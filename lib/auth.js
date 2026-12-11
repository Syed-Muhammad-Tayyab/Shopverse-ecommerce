// Developed by Syed Muhammad Tayyab
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { get } from './db';

const COOKIE = 'sv_token';
const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || 'shopverse-dev-secret-please-change');

export async function createSession(user) {
  const token = await new SignJWT({ id: user.id, role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 7 });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function currentUser() {
  try {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret());
    const user = await get('users', payload.id);
    if (!user) return null;
    const { password, ...safe } = user;
    return safe;
  } catch {
    return null;
  }
}

export const publicUser = (u) => { if (!u) return null; const { password, ...rest } = u; return rest; };

export const json = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 400) => NextResponse.json({ error: message }, { status });

export async function requireAdmin() {
  const user = await currentUser();
  if (!user || user.role !== 'admin') return { error: fail('Admin access required', 401) };
  return { user };
}
