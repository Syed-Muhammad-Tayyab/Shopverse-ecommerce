// Developed by Syed Muhammad Tayyab
import { insert } from '@/lib/db';
import { json, fail } from '@/lib/auth';

export async function POST(req) {
  const { name = '', email = '', subject = '', message = '', phone = '' } = await req.json();
  if (name.trim().length < 2) return fail('Please enter your name');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail('Please enter a valid email');
  if (message.trim().length < 5) return fail('Please write a message');
  await insert('messages', { name: name.trim().slice(0, 80), email: email.trim(), phone: phone.trim().slice(0, 30), subject: subject.trim().slice(0, 120) || 'General enquiry', message: message.trim().slice(0, 3000), read: false });
  return json({ ok: true }, 201);
}
