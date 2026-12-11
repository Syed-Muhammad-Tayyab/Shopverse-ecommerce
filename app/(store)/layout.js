// Developed by Syed Muhammad Tayyab
import { SiteHeader, Footer, BottomNav } from '@/components/store/Chrome';

export default function StoreLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <BottomNav />
    </>
  );
}
