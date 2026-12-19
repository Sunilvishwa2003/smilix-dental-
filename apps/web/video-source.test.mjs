import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveVideoSource } from './src/video-source.mjs';

test('resolves approved direct MP4 sources', () => {
  assert.deepEqual(resolveVideoSource('https://cdn.example/video.mp4'), { kind: 'mp4', src: 'https://cdn.example/video.mp4' });
});
test('resolves YouTube URL forms to privacy-enhanced embeds', () => {
  for (const url of ['https://youtu.be/abcdefghijk', 'https://youtube.com/watch?v=abcdefghijk', 'https://www.youtube.com/shorts/abcdefghijk']) {
    assert.deepEqual(resolveVideoSource(url), { kind: 'embed', src: 'https://www.youtube-nocookie.com/embed/abcdefghijk' });
  }
});
test('resolves Vimeo URLs to player embeds', () => {
  assert.deepEqual(resolveVideoSource('https://vimeo.com/123456'), { kind: 'embed', src: 'https://player.vimeo.com/video/123456' });
});
test('rejects malformed, non-HTTPS, credentialed and untrusted sources', () => {
  for (const url of ['', 'http://cdn.example/video.mp4', 'https://user:pass@cdn.example/video.mp4', 'https://evil.example/watch?v=abcdefghijk', 'https://youtube.com/watch?v=short', 'https://vimeo.com/not-a-number']) {
    assert.equal(resolveVideoSource(url), null, url);
  }
});
