import { useEffect } from 'react';

const SITE = 'The Horizon Journal';

// sets the page title and meta description, used for SEO
export function useDocumentTitle(title, description) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : SITE;
    const meta = document.querySelector('meta[name="description"]');
    const previous = meta?.getAttribute('content');
    if (meta && description) meta.setAttribute('content', description);
    return () => {
      if (meta && previous) meta.setAttribute('content', previous);
    };
  }, [title, description]);
}
