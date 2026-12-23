'use client';
// GitHub Pages shows this for any address without a file. Products added in the admin panel
// have no pre-built page, so open them here; everything else gets the normal 404 page.
import { useEffect, useState } from 'react';
import { SiteHeader, Footer, BottomNav } from '@/components/store/Chrome';
import ProductView from '@/pages-demo/ProductView';
import NotFound from '@/pages-demo/NotFoundView';

export default function PagesNotFound() {
  const [params, setParams] = useState(null);
  useEffect(() => {
    const id = location.pathname.match(/\/product\/([^/]+)\/?$/)?.[1];
    if (id) setParams(Promise.resolve({ id: decodeURIComponent(id) }));
  }, []);
  if (!params) return <NotFound />;
  return <><SiteHeader /><main className="min-h-[60vh]"><ProductView params={params} /></main><Footer /><BottomNav /></>;
}
