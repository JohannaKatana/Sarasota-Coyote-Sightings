import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE_URL, metaFor } from '../seo.js';

function setTag(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
    const [, key, name] = selector.match(/\[(\w+)="([^"]+)"\]/);
    el.setAttribute(key, name);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

/** Keeps the page title, description and canonical link in sync with the current page. */
export default function usePageMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const path = pathname.startsWith('/sighting/') ? null : pathname.replace(/\/+$/, '') || '/';
    const meta = path ? metaFor(path) : { title: 'Coyote sighting | Sarasota Coyote Sightings', description: metaFor('/').description };
    document.title = meta.title;
    setTag('meta[name="description"]', 'content', meta.description);
    setTag('meta[property="og:title"]', 'content', meta.title);
    setTag('meta[property="og:description"]', 'content', meta.description);
    setTag('meta[property="og:url"]', 'content', SITE_URL + pathname);
    setTag('link[rel="canonical"]', 'href', SITE_URL + (path ?? pathname));
    setTag('meta[name="robots"]', 'content', pathname.startsWith('/admin') ? 'noindex, nofollow' : 'index, follow');
  }, [pathname]);
}
