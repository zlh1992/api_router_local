import { randomBytes } from 'crypto';

export function generateApiKey(): string {
  const bytes = randomBytes(24);
  return bytes.toString('base64').replace(/[+/=]/g, '').substring(0, 32);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}
