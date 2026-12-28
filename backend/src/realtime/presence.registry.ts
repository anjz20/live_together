/**
 * Who is connected right now and what they have open, derived only from live sockets.
 * It lives in memory on purpose: if the process restarts, nobody is online until they reconnect.
 */
interface Connection {
  userId: string;
  coupleId?: string;
  /** Game sessions this phone has open. */
  games: Set<string>;
  /** Whether the shared music and movie screen is open. */
  inLounge: boolean;
}

export type ConnectionState = 'online' | 'reconnecting' | 'offline';

/** A dropped phone usually returns within seconds, so it shows as reconnecting before offline. */
const RECONNECT_GRACE_MS = 12_000;
const TYPING_TTL_MS = 6_000;

class PresenceRegistry {
  private connections = new Map<string, Connection>();
  private graceTimers = new Map<string, NodeJS.Timeout>();
  private typingTimers = new Map<string, NodeJS.Timeout>();

  connect(socketId: string, userId: string, coupleId?: string): void {
    this.connections.set(socketId, { userId, coupleId, games: new Set(), inLounge: false });
    this.clearGrace(userId);
  }

  /** Returns true when that was the user's last connection. */
  disconnect(socketId: string): boolean {
    const connection = this.connections.get(socketId);
    this.connections.delete(socketId);
    if (!connection) return false;
    const last = this.of(connection.userId).length === 0;
    if (last) this.setTyping(connection.userId, false);
    return last;
  }

  startGrace(userId: string, onExpired: () => void): void {
    this.clearGrace(userId);
    this.graceTimers.set(
      userId,
      setTimeout(() => {
        this.graceTimers.delete(userId);
        onExpired();
      }, RECONNECT_GRACE_MS),
    );
  }

  private clearGrace(userId: string): void {
    const timer = this.graceTimers.get(userId);
    if (timer) clearTimeout(timer);
    this.graceTimers.delete(userId);
  }

  setCouple(userId: string, coupleId?: string): void {
    for (const connection of this.of(userId)) {
      connection.coupleId = coupleId;
      if (!coupleId) connection.games.clear();
    }
  }

  openGame(socketId: string, sessionId: string): void {
    const connection = this.connections.get(socketId);
    if (!connection) return;
    // One phone shows one game at a time.
    connection.games.clear();
    connection.games.add(sessionId);
  }

  closeGame(socketId: string, sessionId: string): void {
    this.connections.get(socketId)?.games.delete(sessionId);
  }

  gamesOpenOn(socketId: string): string[] {
    return [...(this.connections.get(socketId)?.games ?? [])];
  }

  setLounge(socketId: string, inLounge: boolean): void {
    const connection = this.connections.get(socketId);
    if (connection) connection.inLounge = inLounge;
  }

  /** Returns whether the value changed. Typing switches itself off if the phone goes quiet. */
  setTyping(userId: string, isTyping: boolean, onExpired?: () => void): boolean {
    const existing = this.typingTimers.get(userId);
    if (existing) clearTimeout(existing);
    this.typingTimers.delete(userId);
    if (isTyping) {
      this.typingTimers.set(
        userId,
        setTimeout(() => {
          this.typingTimers.delete(userId);
          onExpired?.();
        }, TYPING_TTL_MS),
      );
    }
    return Boolean(existing) !== isTyping;
  }

  stateOf(userId: string): ConnectionState {
    if (this.of(userId).length > 0) return 'online';
    return this.graceTimers.has(userId) ? 'reconnecting' : 'offline';
  }

  isTyping = (userId: string) => this.typingTimers.has(userId);
  isInLounge = (userId: string) => this.of(userId).some((connection) => connection.inLounge);
  isLoungeInUse = (coupleId: string) => [...this.connections.values()].some((c) => c.coupleId === coupleId && c.inLounge);
  hasGameOpen = (userId: string, sessionId: string) => this.of(userId).some((c) => c.games.has(sessionId));
  openGameOf = (userId: string): string | null => this.of(userId).flatMap((c) => [...c.games])[0] ?? null;

  private of(userId: string): Connection[] {
    return [...this.connections.values()].filter((connection) => connection.userId === userId);
  }
}

export const presence = new PresenceRegistry();
