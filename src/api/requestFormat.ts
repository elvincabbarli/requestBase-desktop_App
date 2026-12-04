import type { Endpoint } from '../types';

export function modeForContentType(contentType?: string, fallback?: Endpoint['bodyMode']) {
  if (!contentType) return fallback;
  if (contentType === 'application/x-www-form-urlencoded') return 'urlencoded';
  if (contentType === 'multipart/form-data') return 'multipart';
  if (contentType.startsWith('text/')) return 'text';
  if (contentType.includes('octet-stream') || contentType.startsWith('image/') || contentType.startsWith('audio/') || contentType.startsWith('video/') || contentType === 'application/pdf') return 'binary';
  return 'json';
}

export function encodeBasicCredentials(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}
