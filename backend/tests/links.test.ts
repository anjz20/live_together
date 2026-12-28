import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spotifyUri, youtubeId } from '../src/realtime/media.service';

test('every way YouTube shares a video leads to the same id', () => {
  for (const link of [
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    'https://m.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ&t=42s',
    'https://youtu.be/dQw4w9WgXcQ?si=abc',
    'https://youtube.com/shorts/dQw4w9WgXcQ',
    'https://www.youtube.com/live/dQw4w9WgXcQ?feature=share',
    'https://music.youtube.com/watch?v=dQw4w9WgXcQ',
  ]) {
    assert.equal(youtubeId(link), 'dQw4w9WgXcQ', link);
  }
});

test('anything that is not a video link is refused', () => {
  for (const link of [
    '', 'hello', 'https://www.youtube.com/', 'https://www.youtube.com/watch?v=short',
    'https://evil.example/watch?v=dQw4w9WgXcQ', 'https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ',
    'javascript:alert(1)//youtu.be/dQw4w9WgXcQ',
  ]) {
    assert.equal(youtubeId(link), null, link);
  }
});

test('Spotify links and URIs become one URI', () => {
  const id = '4cOdK2wGLETKBW3PvgPWqT';
  assert.equal(spotifyUri(`https://open.spotify.com/track/${id}?si=123`), `spotify:track:${id}`);
  assert.equal(spotifyUri(`https://open.spotify.com/intl-de/album/${id}`), `spotify:album:${id}`);
  assert.equal(spotifyUri(`spotify:playlist:${id}`), `spotify:playlist:${id}`);
  assert.equal(spotifyUri(`https://open.spotify.com.evil.example/track/${id}`), null);
  assert.equal(spotifyUri('Our song'), null);
});
