// Developed by Syed Muhammad Tayyab
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';
import StoreProvider from '@/components/store/StoreProvider';

export const metadata = {
  title: { default: 'ShopVerse — Every brand. One cart.', template: '%s · ShopVerse' },
  description: 'Shoes, sports gear, computer accessories, clothing, watches, suits and more from the world’s favourite brands. Developed by Syed Muhammad Tayyab.',
  authors: [{ name: 'Syed Muhammad Tayyab' }],
  icons: { icon: '/favicon.svg' },
};
export const viewport = { themeColor: '#1557ff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
