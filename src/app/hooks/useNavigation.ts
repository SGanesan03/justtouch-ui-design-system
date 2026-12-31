import { useState, useCallback, useMemo, useEffect } from 'react';
import { SIDEBAR_CATEGORIES } from '@data/catalog';
import { DEFAULT_PAGE_ID } from '@constants';
import type { AppView, FlatNavItem } from '@justtouch/ui';
import { BASE_VARIANTS_REGISTRY } from '@justtouch/ui';

function getInitialPageId(): string {
  const hash = window.location.hash.slice(1);
  return hash || DEFAULT_PAGE_ID;
}

function getInitialView(pageId: string): AppView {
  return pageId !== DEFAULT_PAGE_ID || window.location.hash ? 'docs' : 'landing';
}

export function useNavigation() {
  const [view, setView] = useState<AppView>(() => getInitialView(getInitialPageId()));
  const [activePageId, setActivePageId] = useState<string>(getInitialPageId);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');

  // Keep hash in sync with activePageId
  useEffect(() => {
    if (view === 'docs') {
      window.location.hash = activePageId;
    } else {
      history.replaceState(null, '', window.location.pathname);
    }
  }, [activePageId, view]);

  // Handle browser back/forward
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash) {
        setActivePageId(hash);
        setView('docs');
      } else {
        setView('landing');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const allItems = useMemo<FlatNavItem[]>(
    () =>
      SIDEBAR_CATEGORIES.flatMap((cat) =>
        cat.items.map((item) => {
          const count = BASE_VARIANTS_REGISTRY[item.id]?.length;
          return { ...item, count, categoryId: cat.id, categoryTitle: cat.title };
        }),
      ),
    [],
  );

  const currentIndex = allItems.findIndex((i) => i.id === activePageId);
  const currentItem  = allItems[currentIndex] ?? allItems[0];
  const prevItem     = currentIndex > 0 ? allItems[currentIndex - 1] : null;
  const nextItem     = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

  const navigateDocs = useCallback((pageId: string = DEFAULT_PAGE_ID) => {
    setActivePageId(pageId);
    setView('docs');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  const goLanding = useCallback(() => { setView('landing'); setActivePageId(DEFAULT_PAGE_ID); }, []);
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  const openMobileMenu  = useCallback(() => setMobileMenuOpen(true), []);

  return { view, activePageId, mobileMenuOpen, sidebarSearch, setSidebarSearch, allItems, currentItem, prevItem, nextItem, navigateDocs, goLanding, closeMobileMenu, openMobileMenu } as const;
}
