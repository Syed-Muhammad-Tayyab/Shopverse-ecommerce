// Developed by Syed Muhammad Tayyab
import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-canvas p-6 text-center">
      <div>
        <div className="text-grad text-8xl font-extrabold">404</div>
        <h1 className="mt-2 text-2xl font-extrabold">This page wandered off</h1>
        <p className="mt-1 text-muted">Let’s get you back to shopping.</p>
        <Link href="/" className="btn-primary mt-6">Go home</Link>
        <p className="mt-10 text-xs text-muted">Developed by Syed Muhammad Tayyab</p>
      </div>
    </div>
  );
}
