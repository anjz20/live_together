/** Mirrors the server's rules, so a wrong link is caught while the user is still looking at it. */
export function youtubeId(link: string): string | null {
  const match =
    /^https?:\/\/(?:(?:www|m|music)\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})(?![\w-])/.exec(link.trim());
  return match?.[1] ?? null;
}

export function spotifyUri(link: string): string | null {
  const text = link.trim();
  const match =
    /^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{22})(?![A-Za-z0-9])/.exec(text) ??
    /^spotify:(track|album|playlist|episode|show|artist):([A-Za-z0-9]{22})$/.exec(text);
  return match ? `spotify:${match[1]}:${match[2]}` : null;
}

export const videoUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const videoThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const spotifyUrl = (uri: string) => `https://open.spotify.com/${uri.split(':').slice(1).join('/')}`;

export interface MediaDetails {
  title: string;
  artworkUrl: string;
}

/** Both services describe any public link without needing an account. Falls back quietly. */
export async function lookUp(kind: 'video' | 'song', url: string): Promise<MediaDetails> {
  const endpoint = kind === 'video' ? 'https://www.youtube.com/oembed?format=json&url=' : 'https://open.spotify.com/oembed?url=';
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 3500);
  try {
    const res = await fetch(endpoint + encodeURIComponent(url), { signal: abort.signal });
    const data = await res.json();
    return { title: String(data.title ?? ''), artworkUrl: String(data.thumbnail_url ?? '') };
  } catch {
    return { title: '', artworkUrl: '' };
  } finally {
    clearTimeout(timer);
  }
}
