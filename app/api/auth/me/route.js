// Developed by Syed Muhammad Tayyab
import { json, currentUser } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET() { return json({ user: await currentUser() }); }
