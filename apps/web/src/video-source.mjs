/** Resolve an allowlisted video URL to a browser player source. */
export function resolveVideoSource(value) {
  try {
    if (typeof value !== 'string' || !value || value.length > 2000) return null;
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (/\.mp4$/i.test(url.pathname)) return { kind: 'mp4', src: url.href };
    const idPattern = /^[A-Za-z0-9_-]{11}$/;
    let youtubeId = '';
    if (url.hostname === 'youtu.be') youtubeId = url.pathname.slice(1);
    else if (['youtube.com', 'www.youtube.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') youtubeId = url.searchParams.get('v') || '';
      else youtubeId = url.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})$/)?.[1] || '';
    }
    if (idPattern.test(youtubeId)) return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${youtubeId}` };
    if (['vimeo.com', 'www.vimeo.com'].includes(url.hostname)) {
      const id = url.pathname.match(/^\/(\d+)$/)?.[1];
      if (id) return { kind: 'embed', src: `https://player.vimeo.com/video/${id}` };
    }
    return null;
  } catch { return null; }
}
