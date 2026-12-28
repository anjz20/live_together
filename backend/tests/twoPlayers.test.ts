/**
 * Two real Socket.IO clients against a real server and database.
 * Run with TEST_MONGODB_URI pointing at a disposable server: the test database is dropped afterwards.
 */
import assert from 'node:assert/strict';
import { ChildProcess, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';

// The very client the app ships with, so protocol differences would show up here.
const { io } = createRequire(path.join(__dirname, '../../mobile/package.json'))('socket.io-client');

const mongoBase = process.env.TEST_MONGODB_URI;
const port = Number(process.env.TEST_PORT ?? 5071);
const base = `http://127.0.0.1:${port}`;
const skip = mongoBase ? false : 'set TEST_MONGODB_URI to run';
const dbName = `together_test_${Date.now()}`;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let server: ChildProcess;

class Phone {
  socket: any;
  id = '';
  token = '';
  inviteCode = '';
  inbox: Array<{ event: string; data: any }> = [];

  async request(method: string, url: string, body?: unknown) {
    const response = await fetch(`${base}/api${url}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.token}` },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: response.status, ...((await response.json()) as any) };
  }
  async signup(name: string) {
    const username = `${name.replace(/\W/g, '')}${Date.now()}`;
    const { data } = await this.request('POST', '/auth/signup', {
      displayName: name, username, email: `${username}@example.test`, password: 'test-password-1',
    });
    this.id = data.user.id;
    this.token = data.accessToken;
    this.inviteCode = data.user.inviteCode;
  }
  connect(): Promise<void> {
    this.socket = io(base, { auth: { token: this.token }, transports: ['websocket'], forceNew: true });
    this.socket.onAny((event: string, data: any) => this.inbox.push({ event, data }));
    return new Promise((resolve, reject) => {
      this.socket.once('connect', resolve);
      this.socket.once('connect_error', reject);
    });
  }
  emit = (event: string, payload: unknown = {}) => this.socket.timeout(4000).emitWithAck(event, payload);

  async until(event: string, match: (data: any) => boolean = () => true, ms = 4000): Promise<any> {
    const deadline = Date.now() + ms;
    while (Date.now() < deadline) {
      const found = this.inbox.find((item) => item.event === event && match(item.data));
      if (found) return found.data;
      await wait(10);
    }
    throw new Error(`${event} never arrived`);
  }
  clear = () => { this.inbox = []; };
}

const maya = new Phone();
const liam = new Phone();
const stranger = new Phone();

async function startGame(gameType: string) {
  const invite = await maya.emit('game:invite', { gameType });
  const sessionId = invite.session._id;
  const accepted = await liam.emit('game:invite-accept', { sessionId });
  assert.equal(accepted.success, true, accepted.error);
  await Promise.all([maya.emit('game:join', { sessionId }), liam.emit('game:join', { sessionId })]);
  return { sessionId, session: (await maya.emit('game:join', { sessionId })).session };
}
const move = (phone: Phone, sessionId: string, action: object, extra: object = {}) =>
  phone.emit('game:move', { sessionId, action, moveId: Math.random().toString(36), ...extra });

before(async () => {
  if (skip) return;
  server = spawn(process.execPath, ['--import', 'tsx', 'src/server.ts'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), MONGODB_URI: `${mongoBase}/${dbName}`, NODE_ENV: 'test' },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  for (let i = 0; i < 100; i += 1) {
    if (await fetch(`${base}/health`).then((r) => r.ok, () => false)) return;
    await wait(150);
  }
  throw new Error('server did not start');
});

after(async () => {
  if (skip) return;
  for (const phone of [maya, liam, stranger]) phone.socket?.disconnect();
  server.kill();
  const connection = await mongoose.createConnection(`${mongoBase}/${dbName}`).asPromise();
  await connection.dropDatabase();
  await connection.close();
});

test('two phones, one little world', { skip }, async (t) => {
  await t.test('an unauthenticated socket is refused', async () => {
    const intruder = new Phone();
    intruder.token = 'not-a-token';
    await assert.rejects(intruder.connect());
    intruder.socket.disconnect();
  });

  await t.test('an invitation link connects two people once, and only two', async () => {
    const [ana, ben, late] = [new Phone(), new Phone(), new Phone()];
    await Promise.all([ana.signup('Ana<b>'), ben.signup('ben'), late.signup('late')]);
    await Promise.all([ana.connect(), ben.connect()]);
    const { data: invite } = await ana.request('POST', '/couples/invites');
    assert.match(invite.url, new RegExp(`^http://[^/]+/invite/${invite.token}$`));
    assert.equal((await ana.request('POST', '/couples/invites')).data.token, invite.token, 'sharing again keeps the first link alive');

    // The page a browser shows, and what link previews fetch, does not use the invitation up.
    const page = await fetch(`${base}/invite/${invite.token}`);
    const html = await page.text();
    assert.equal(page.status, 200);
    assert.ok(html.includes(`together://invite/${invite.token}`) && html.includes(ana.inviteCode));
    assert.ok(html.includes('Ana&lt;b&gt;') && !html.includes('Ana<b>'), 'names are shown as text');
    const seen = await new Phone().request('GET', `/couples/invites/${invite.token}`);
    assert.equal(seen.data.inviterName, 'Ana<b>');

    assert.equal((await ana.request('POST', `/couples/invites/${invite.token}/accept`)).code, 'SELF_PAIRING_NOT_ALLOWED');
    const answers = await Promise.all([ben, late].map((phone) => phone.request('POST', `/couples/invites/${invite.token}/accept`)));
    assert.equal(answers.filter((answer) => answer.success).length, 1, 'two people tapping at once cannot both get in');
    const [winner, loser] = answers[0].success ? [ben, late] : [late, ben];
    await ana.until('couple:paired');
    assert.equal((await winner.request('POST', `/couples/invites/${invite.token}/accept`)).success, true, 'a second tap is harmless');
    assert.equal((await loser.request('GET', '/couples/me')).status, 404);
    assert.equal((await winner.request('GET', '/couples/me')).data.relationshipStartDate, undefined, 'no invented start date');
    assert.equal((await fetch(`${base}/invite/${invite.token}`)).status, 404);
    assert.equal((await ana.request('POST', '/couples/invites')).code, 'ALREADY_PAIRED');

    // Turned off by its owner.
    const { data: other } = await loser.request('POST', '/couples/invites');
    await loser.request('DELETE', '/couples/invites');
    assert.equal((await fetch(`${base}/invite/${other.token}`)).status, 404);
    assert.equal((await loser.request('GET', '/couples/invites')).data, null);
    ana.socket.disconnect();
    ben.socket.disconnect();
  });

  await t.test('pairing reaches both phones live, without reconnecting', async () => {
    await Promise.all([maya.signup('maya'), liam.signup('liam'), stranger.signup('stranger')]);
    await Promise.all([maya.connect(), liam.connect(), stranger.connect()]);
    assert.equal((await maya.emit('game:invite', { gameType: 'ludo' })).code, 'NO_COUPLE');

    const sent = await maya.request('POST', '/couples/pair/request', { inviteCode: liam.inviteCode });
    assert.equal(sent.status, 201);
    const request = await liam.until('pairing:request');
    const answer = await liam.request('POST', `/couples/pair/requests/${request._id}/respond`, { action: 'accept' });
    assert.equal(answer.success, true, answer.message);
    await Promise.all([maya.until('couple:paired'), liam.until('couple:paired')]);
  });

  await t.test('presence shows real connections only', async () => {
    const state = await maya.until('live:state', (s) => s.members.every((m: any) => m.connection === 'online'));
    assert.equal(state.together, null);

    liam.clear(); maya.clear();
    await liam.emit('chat:typing', { isTyping: true });
    await maya.until('live:state', (s) => s.members.find((m: any) => m.userId === liam.id).isTyping);
    await liam.emit('chat:send', { text: 'hi love', clientId: 'c1' });
    const message = await maya.until('chat:new');
    assert.equal(message.text, 'hi love');
    assert.equal(message.clientId, 'c1');
    await maya.until('live:state', (s) => !s.members.find((m: any) => m.userId === liam.id).isTyping);
  });

  await t.test('listening together needs music playing and both phones there', async () => {
    maya.clear();
    await maya.emit('media:lounge', { open: true });
    await maya.emit('media:music', { playing: true, track: 'Our song' });
    const alone = await maya.until('live:state', (s) => s.media.music?.isPlaying);
    assert.equal(alone.together, null);
    await liam.emit('media:lounge', { open: true });
    await maya.until('live:state', (s) => s.together?.kind === 'listening');
    await liam.emit('media:music', { playing: false });
    maya.clear();
    await Promise.all([maya.emit('media:lounge', { open: false }), liam.emit('media:lounge', { open: false })]);
  });

  await t.test('one shared player: same video, one thing at a time, paused when both leave', async () => {
    const watch = (id: string) => `https://www.youtube.com/watch?v=${id}`;
    await Promise.all([maya.emit('media:lounge', { open: true }), liam.emit('media:lounge', { open: true })]);
    await maya.emit('media:music', { playing: true, track: 'https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT', title: 'Our song' });
    liam.clear();
    await maya.emit('media:youtube', { playing: true, url: 'https://youtu.be/dQw4w9WgXcQ?si=x', title: 'First dance', positionSec: 12 });
    const live = await liam.until('live:state', (s) => s.together?.kind === 'watching');
    assert.equal(live.media.video.url, watch('dQw4w9WgXcQ'));
    assert.equal(live.media.video.title, 'First dance');
    assert.equal(live.media.video.positionSec, 12);
    assert.equal(live.media.music.uri, 'spotify:track:4cOdK2wGLETKBW3PvgPWqT');
    assert.equal(live.media.music.isPlaying, false, 'the song makes way for the video');

    assert.equal((await liam.emit('media:youtube', { playing: true, url: 'https://example.test/x' })).code, 'INVALID_LINK');
    await liam.emit('media:youtube', { playing: true, url: watch('aaaaaaaaaaa'), title: 'Second' });
    const recent = await liam.request('GET', '/watch-rooms/recent');
    assert.deepEqual(recent.data.map((item: any) => item.title), ['Second', 'First dance']);

    await maya.emit('media:lounge', { open: false });
    const stillOn = (await maya.emit('live:sync')).live;
    assert.equal(stillOn.media.video.isPlaying, true, 'one of them is still watching');
    await liam.emit('media:lounge', { open: false });
    const settled = (await maya.emit('live:sync')).live;
    assert.equal(settled.media.video.isPlaying, false);
    assert.ok(settled.media.video.positionSec < 5, 'kept its place');
    maya.clear();
  });

  await t.test('invitations: receive, decline, withdraw, and never fork into two games', async () => {
    liam.clear(); maya.clear();
    const { session } = await maya.emit('game:invite', { gameType: 'connect_four' });
    const received = await liam.until('game:invite-received');
    assert.equal(received.sessionId, session._id);
    assert.equal((await maya.emit('game:invite-accept', { sessionId: session._id })).code, 'FORBIDDEN');
    await liam.emit('game:invite-reject', { sessionId: session._id });
    await maya.until('game:invite-rejected');
    assert.equal((await liam.emit('game:invite-accept', { sessionId: session._id })).code, 'INVITE_EXPIRED');

    const withdrawn = await maya.emit('game:invite', { gameType: 'connect_four' });
    await maya.emit('game:invite-cancel', { sessionId: withdrawn.session._id });
    await liam.until('game:invite-cancelled');

    const both = await Promise.all([maya, liam].map((p) => p.emit('game:invite', { gameType: 'rock_paper_scissors' })));
    assert.equal(both[0].session._id, both[1].session._id, 'inviting at the same moment opens one shared game');
    await maya.emit('game:end', { sessionId: both[0].session._id });
  });

  await t.test('tic tac toe: turns, stale taps, retries, outsiders and rematch', async () => {
    const { sessionId, session } = await startGame('tic_tac_toe');
    const first = session.state.turnUserId === maya.id ? maya : liam;
    const second = first === maya ? liam : maya;
    assert.ok(session.timer.endsAt, 'the clock runs once both are in the room');

    assert.equal((await move(second, sessionId, { type: 'place', index: 0 })).code, 'NOT_YOUR_TURN');
    assert.equal((await move(stranger, sessionId, { type: 'place', index: 0 })).success, false);
    assert.equal((await stranger.emit('game:join', { sessionId })).success, false);

    second.clear();
    const opening = await move(first, sessionId, { type: 'place', index: 0 }, { moveId: 'same-tap', version: session.version });
    assert.equal(opening.success, true);
    const seen = await second.until('game:state', (s) => s._id === sessionId && s.version === opening.session.version);
    assert.deepEqual(seen.state.board, opening.session.state.board);

    const retry = await move(first, sessionId, { type: 'place', index: 0 }, { moveId: 'same-tap', version: session.version });
    assert.equal(retry.success, true, 'a retried move is acknowledged');
    assert.equal(retry.session.version, opening.session.version, 'and not applied twice');

    const stale = await move(second, sessionId, { type: 'place', index: 1 }, { version: session.version });
    assert.equal(stale.code, 'STALE_STATE');
    assert.equal(stale.session.version, opening.session.version, 'the rejection carries the real board');

    // Two taps in the same instant: exactly one may count.
    const race = await Promise.all([3, 4].map((index) => move(second, sessionId, { type: 'place', index })));
    assert.equal(race.filter((r) => r.success).length, 1);

    const { board } = race.find((r) => r.success).session.state;
    const other = board[3] ? 5 : 6;
    await move(first, sessionId, { type: 'place', index: 1 });
    await move(second, sessionId, { type: 'place', index: other });
    const final = await move(first, sessionId, { type: 'place', index: 2 });
    assert.equal(final.session.status, 'completed');
    assert.equal(final.session.winnerUserId, first.id);
    assert.equal(final.session.series[first.id], 1);
    assert.equal((await move(second, sessionId, { type: 'place', index: 8 })).code, 'GAME_OVER');

    liam.clear(); maya.clear();
    assert.equal((await first.emit('game:rematch', { sessionId })).started, false, 'a rematch needs both');
    await second.until('game:rematch-requested');
    const rematch = await second.emit('game:rematch', { sessionId });
    assert.equal(rematch.started, true);
    const { session: again } = await first.until('game:rematch-accepted');
    assert.equal(again.matchNumber, 2);
    assert.equal(again.series[first.id], 1, 'the running score survives');
    assert.equal(again.state.turnUserId, second.id, 'the other partner opens this time');
    await maya.emit('game:end', { sessionId: again._id });
    await liam.until('game:ended');
  });

  await t.test('simultaneous answers both count and stay secret', async () => {
    const { sessionId } = await startGame('rock_paper_scissors');
    liam.clear();
    await move(maya, sessionId, { type: 'pick', hand: 'rock', round: 1 });
    const peek = await liam.until('game:state', (s) => s.state?.partnerPicked);
    assert.ok(!JSON.stringify(peek.state).includes('rock'));
    await move(liam, sessionId, { type: 'pick', hand: 'scissors', round: 1 });

    const both = await Promise.all([
      move(maya, sessionId, { type: 'pick', hand: 'paper', round: 2 }),
      move(liam, sessionId, { type: 'pick', hand: 'rock', round: 2 }),
    ]);
    assert.ok(both.every((r) => r.success), 'neither pick is lost to the other');
    const { session } = await maya.emit('game:join', { sessionId });
    assert.equal(session.scores[maya.id], 2);
    assert.equal(session.state.round, 3);
    await maya.emit('game:end', { sessionId });
  });

  await t.test('drawing: ink flows to the partner and survives a reconnect, only from the artist', async () => {
    const { sessionId, session } = await startGame('draw_guess');
    const artist = session.state.drawerId === maya.id ? maya : liam;
    const guesser = artist === maya ? liam : maya;
    await move(artist, sessionId, { type: 'choose', index: 0 });
    const stroke = { id: 's1', canvasId: '1-0', color: '#E879A9', width: 0.01, points: [0.1, 0.1, 0.5, 0.5] };
    guesser.clear();
    await artist.emit('game:draw', { sessionId, stroke, done: false });
    await guesser.until('game:draw', (d) => !d.done);
    assert.equal((await artist.emit('game:draw', { sessionId, stroke, done: true })).saved, true);
    assert.equal((await guesser.emit('game:draw', { sessionId, stroke: { ...stroke, id: 's2' }, done: true })).saved, false);
    // A guess must not wipe ink that was saved while it was being processed.
    await Promise.all([
      move(guesser, sessionId, { type: 'guess', text: 'zzzz' }),
      artist.emit('game:draw', { sessionId, stroke: { ...stroke, id: 's3' }, done: true }),
    ]);
    const rejoined = await guesser.emit('game:join', { sessionId });
    assert.deepEqual(rejoined.session.canvas.map((s: any) => s.id), ['s1', 's3']);
    await maya.emit('game:end', { sessionId });
  });

  await t.test('a dropped phone pauses the clock, shows as reconnecting, and returns to the same game', async () => {
    const { sessionId, session } = await startGame('ludo');
    maya.clear();
    liam.socket.io.engine.close();
    await maya.until('live:state', (s) => s.members.find((m: any) => m.userId === liam.id).connection === 'reconnecting');
    const paused = await maya.until('game:state', (s) => s._id === sessionId && s.timer?.endsAt === null);
    assert.ok(paused.timer.remainingMs > 30_000);

    for (let i = 0; i < 100 && !liam.socket.connected; i += 1) await wait(50);
    const back = await liam.emit('game:join', { sessionId });
    assert.equal(back.session.version, session.version);
    assert.ok(back.session.timer.endsAt, 'and the clock starts again');

    maya.clear();
    liam.socket.disconnect();
    await maya.until('live:state', (s) => s.members.find((m: any) => m.userId === liam.id).connection === 'offline');
    await liam.connect();
    const { live } = await liam.emit('live:sync');
    assert.ok(live.games.some((g: any) => g.sessionId === sessionId && g.status === 'active'));
    await maya.emit('game:end', { sessionId });
  });

  await t.test('sealed things stay sealed, and bad input cannot crash the server', async () => {
    await maya.request('GET', '/relationship/daily-question');
    await maya.request('POST', '/relationship/daily-question/answer', { answer: 'the night train' });
    const before = await liam.request('GET', '/relationship/daily-question');
    assert.equal(before.data.today.answers[0].answer, null);
    const revealed = await liam.request('POST', '/relationship/daily-question/answer', { answer: 'the rain' });
    assert.ok(revealed.data.answers.some((a: any) => a.answer === 'the night train'));

    const letter = await maya.request('POST', '/relationship/letters', { title: 'Open when', body: 'secret words' });
    assert.equal((await liam.request('GET', '/relationship/letters')).data[0].body, null);
    assert.equal((await maya.request('POST', `/relationship/letters/${letter.data._id}/open`)).status, 404);
    assert.equal((await liam.request('POST', `/relationship/letters/${letter.data._id}/open`)).data.body, 'secret words');

    liam.clear();
    await maya.request('POST', '/relationship/gifts', { giftType: 'hug' });
    await liam.until('gift:received', (g) => g.giftType === 'hug');

    // The app used to send the partner's name here, which killed the process.
    assert.equal((await maya.emit('call:offer', { type: 'audio', receiverId: 'Liam' })).success, true);
    for (const payload of [null, 42, 'x', { sessionId: { $ne: null } }, { sessionId: 'nope', action: [] }]) {
      assert.equal((await maya.emit('game:move', payload)).success, false);
    }
    assert.equal((await fetch(`${base}/health`)).ok, true);
  });
});
