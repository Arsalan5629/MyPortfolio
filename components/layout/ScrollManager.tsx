'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

 










export function ScrollManager() {
  const pathname = usePathname();
  const prevPathRef = useRef<string>(pathname);

  useEffect(() => {
     
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      try {
        window.history.scrollRestoration = 'manual';
      } catch {
         
      }
    }

    const resetScroll = () => {
       
      if (window.location.hash) {
        const el = document.getElementById(window.location.hash.slice(1));
        if (el) {
          el.scrollIntoView({ behavior: 'instant' });
          return;
        }
      }

      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    };

    const handlePopState = () => {
      resetScroll();
      requestAnimationFrame(resetScroll);
      setTimeout(resetScroll, 20);
      setTimeout(resetScroll, 80);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!pathname) return;

    const prevPath = prevPathRef.current;
    prevPathRef.current = pathname;

     
    if (typeof window !== 'undefined' && window.location.hash) {
      const hash = window.location.hash.slice(1);
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: 'instant' });
        return;
      }
    }

     
    const resetScroll = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
    };

    resetScroll();
    requestAnimationFrame(() => {
      resetScroll();
      requestAnimationFrame(resetScroll);
    });
    const t1 = setTimeout(resetScroll, 20);
    const t2 = setTimeout(resetScroll, 80);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname]);

  return null;
}
