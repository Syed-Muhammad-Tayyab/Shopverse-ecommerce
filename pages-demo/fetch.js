// Drop-in for fetch('/api/…'): loads the in-browser API the first time it is needed.
export const demoFetch = async (url, opts) => (await import('./server')).handle(url, opts);
