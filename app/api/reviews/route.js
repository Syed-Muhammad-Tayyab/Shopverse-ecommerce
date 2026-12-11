// Developed by Syed Muhammad Tayyab
import { get, insert } from '@/lib/db';
import { json, fail, currentUser } from '@/lib/auth';

export async function POST(req) {
  const user = await currentUser();
  if (!user) return fail('Please sign in to write a review', 401);
  const { productId, rating, comment } = await req.json();
  if (!(await get('products', productId))) return fail('Product not found', 404);
  const r = Number(rating);
  if (!(r >= 1 && r <= 5)) return fail('Rating must be between 1 and 5');
  if (!comment || comment.trim().length < 3) return fail('Please write a short comment');
  const review = await insert('reviews', { productId, rating: r, comment: comment.trim().slice(0, 1000), userId: user.id, name: user.name, approved: true });
  return json(review, 201);
}
