import { memo, useState } from 'react';
import { Search, ChevronRight, ChevronLeft, Moon, Sun, Menu, X } from 'lucide-react';
import { SIDEBAR_CATEGORIES } from '@data/catalog';
import { JustTouchLogo, OnThisPage, ComponentDocumentation } from '@components';
import type { OnThisPageItem } from '@justtouch/ui';
import { LandingPage } from '@pages/LandingPage';
import { ComponentContent } from '@pages/ComponentContent';
import { useTheme, useNavigation } from '@hooks';
import { P, LIGHT, DARK, BASE_VARIANTS_REGISTRY } from '@justtouch/ui';

const getCatalogCount = (item: (typeof SIDEBAR_CATEGORIES)[number]['items'][number]) =>
  BASE_VARIANTS_REGISTRY[item.id]?.length;

// Module-level: no dynamic values, never recreated on re-render
const Watermark = () => (
  <div className="pointer-events-none select-none fixed top-24 right-8 hidden 2xl:block w-[220px] h-[220px] opacity-[0.025] z-0" aria-hidden="true">
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        <linearGradient id="docs-wm-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7B5CF5" />
          <stop offset="100%" stopColor="#C84B8F" />
        </linearGradient>
      </defs>
      <rect x="8" y="14" width="38" height="46" rx="8" fill="url(#docs-wm-a)" />
      <rect x="42" y="12" width="46" height="20" rx="10" fill="url(#docs-wm-a)" />
      <rect x="22" y="26" width="38" height="38" rx="8" fill="url(#docs-wm-a)" />
    </svg>
  </div>
);

export const App = memo(function App() {
  const { darkMode, toggleDarkMode } = useTheme();
  const {
    view, activePageId, mobileMenuOpen, sidebarSearch, setSidebarSearch,
    currentItem, prevItem, nextItem,
    navigateDocs, goLanding, closeMobileMenu, openMobileMenu,
  } = useNavigation();

  const [onThisPageItems, setOnThisPageItems] = useState<OnThisPageItem[]>([]);

  if (view === 'landing') {
    return <LandingPage onNavigateDocs={navigateDocs} darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />;
  }

  const T = darkMode ? DARK : LIGHT;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.pageBg, color: T.text }}>
      <Watermark />

      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <header style={{
        background: T.cardBg,
        borderBottom: `1px solid ${T.border}`,
        position: 'sticky', top: 0, zIndex: 50,
      }}>
        {/* Row 1: logo + controls */}
        <div className="flex items-center justify-between px-4 sm:px-6 h-14"
          style={{ borderBottom: `1px solid ${T.border}` }}>
          <div className="flex items-center gap-4">
            <button onClick={openMobileMenu} className="lg:hidden p-1.5 rounded-md"
              style={{ color: T.textSub }} aria-label="Open menu">
              <Menu className="w-4 h-4" />
            </button>
            <button onClick={goLanding} className="flex items-center gap-2.5">
              <JustTouchLogo size="sm" />
            </button>
            {/* Breadcrumb: visible from small screens upward */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs" style={{ color: T.textSub }}>
              <span className="hidden lg:inline text-[11px]">{currentItem.categoryTitle}</span>
              <ChevronRight className="hidden lg:inline w-3 h-3" style={{ color: T.border }} />
              <span className="font-medium text-[11px] max-w-[120px] truncate" style={{ color: T.text }}>{currentItem.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Prev/Next: hidden on mobile, with label on sm+ */}
            <button disabled={!prevItem} onClick={() => prevItem && navigateDocs(prevItem.id)}
              aria-label={prevItem ? `Previous: ${prevItem.label}` : 'Previous'}
              className="hidden sm:flex items-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-md text-xs transition disabled:opacity-30"
              style={{ color: T.textSub, border: `1px solid ${T.border}` }}>
              <ChevronLeft className="w-3 h-3" />
              <span className="hidden lg:inline max-w-[80px] truncate">{prevItem ? prevItem.label : 'Prev'}</span>
            </button>
            <button disabled={!nextItem} onClick={() => nextItem && navigateDocs(nextItem.id)}
              aria-label={nextItem ? `Next: ${nextItem.label}` : 'Next'}
              className="hidden sm:flex items-center gap-1 px-1.5 sm:px-2.5 py-1.5 rounded-md text-xs transition disabled:opacity-30"
              style={{ color: T.textSub, border: `1px solid ${T.border}` }}>
              <span className="hidden lg:inline max-w-[80px] truncate">{nextItem ? nextItem.label : 'Next'}</span>
              <ChevronRight className="w-3 h-3" />
            </button>
            <div className="hidden sm:block w-px h-4 mx-2" style={{ background: T.border }} />
            <button onClick={toggleDarkMode} className="p-1.5 rounded-md transition"
              style={{ color: T.textSub }}
              aria-label={darkMode ? 'Light mode' : 'Dark mode'}>
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Row 2: category tabs — scrollable on all sizes */}
        <div className="docs-category-tabs flex items-center gap-0 px-4 sm:px-6 overflow-x-auto" style={{ height: 44 }}>
          {SIDEBAR_CATEGORIES.map((cat) => {
            const isActive = cat.items.some((i) => i.id === activePageId);
            return (
              <button key={cat.id}
                onClick={() => navigateDocs(cat.items[0].id)}
                className="shrink-0 px-3 sm:px-4 h-full text-xs font-medium transition border-b-2 whitespace-nowrap"
                style={{
                  borderColor: isActive ? (darkMode ? '#C77CA5' : P.olive) : 'transparent',
                  color: isActive ? T.accent : T.textSub,
                  fontWeight: isActive ? 600 : 400,
                }}>
                {cat.title}
              </button>
            );
          })}
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <>
          <div role="presentation" onClick={closeMobileMenu}
            className="fixed inset-0 z-40 lg:hidden"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }} />
          <aside aria-label="Mobile component navigation" className="docs-mobile-nav fixed top-0 left-0 z-50 h-screen w-64 flex flex-col lg:hidden"
            style={{ background: T.cardBg, borderRight: `1px solid ${T.border}` }}>
            <div className="h-14 px-4 flex items-center justify-between"
              style={{ borderBottom: `1px solid ${T.border}` }}>
              <JustTouchLogo size="sm" />
              <button onClick={closeMobileMenu} style={{ color: T.textSub }} aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-3 py-2" style={{ borderBottom: `1px solid ${T.border}` }}>
              <input type="search" value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search…"
                className="w-full px-3 py-1.5 text-xs rounded-md focus:outline-none"
                style={{ background: T.pageBg, border: `1px solid ${T.border}`, color: T.text }} />
            </div>
            <nav className="flex-1 overflow-y-auto py-3 px-3">
              {SIDEBAR_CATEGORIES.map((cat) => (
                <div key={cat.id} className="mb-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest mb-1 px-1"
                    style={{ color: T.textSub }}>{cat.title}</p>
                  {cat.items.filter(i => i.label.toLowerCase().includes(sidebarSearch.toLowerCase())).map((item) => {
                    const active = item.id === activePageId;
                    return (
                      <button key={item.id} onClick={() => navigateDocs(item.id)}
                        className="w-full text-left px-2 py-1.5 rounded-md text-xs transition mb-px"
                        style={{
                          background: active ? `${P.olive}10` : 'transparent',
                          color: active ? P.olive : T.textSub,
                          fontWeight: active ? 600 : 400,
                        }}>
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </aside>
        </>
      )}

      {/* ── Body ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0 relative z-10 lg:pl-60">

        {/* Sidebar */}
        <aside aria-label="Component sidebar" className="docs-sidebar hidden lg:flex flex-col w-60 shrink-0 fixed top-[96px] left-0 h-[calc(100vh-96px)] overflow-y-auto z-20"
          style={{ borderRight: `1px solid ${T.border}`, background: T.sidebarBg }}>

          <div className="px-3 pt-4 pb-3" style={{ borderBottom: `1px solid ${T.border}` }}>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: P.textMuted }} />
              <input type="search" value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Filter…" aria-label="Filter components"
                className="w-full pl-8 pr-2 py-2 text-sm rounded-md focus:outline-none"
                style={{ background: T.cardBg, border: `1px solid ${T.border}`, color: T.text }} />
            </div>
          </div>

          <nav className="flex-1 py-3 px-2" aria-label="Component list">
            {(() => {
              const activeCat = SIDEBAR_CATEGORIES.find(cat =>
                cat.items.some(i => i.id === activePageId)
              ) ?? SIDEBAR_CATEGORIES[0];
              const items = activeCat.items.filter(i =>
                i.label.toLowerCase().includes(sidebarSearch.toLowerCase())
              );
              return (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-widest px-2 mb-3"
                    style={{ color: darkMode ? P.amber : P.olive }}>{activeCat.title}</p>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const active = item.id === activePageId;
                      return (
                        <button key={item.id} onClick={() => navigateDocs(item.id)}
                          aria-current={active ? 'page' : undefined}
                          className="w-full text-left px-3 py-2.5 rounded-md text-[13px] transition flex items-center justify-between"
                          style={{
                            background: active ? `${T.accent}18` : 'transparent',
                            color: active ? T.accent : T.textSub,
                            fontWeight: active ? 650 : 450,
                            borderLeft: `2px solid ${active ? T.accent : 'transparent'}`,
                          }}>
                          <span className="truncate pr-2">{item.label}</span>
                          {getCatalogCount(item) !== undefined && (
                            <span className="min-w-5 h-5 inline-flex items-center justify-center rounded-full text-[10px] tabular-nums shrink-0 ml-1"
                              style={{ color: active ? T.accent : T.textSub, background: active ? `${T.accent}12` : 'transparent' }}>{getCatalogCount(item)}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              );
            })()}
          </nav>

          <div className="px-3 py-3 mt-auto" style={{ borderTop: `1px solid ${T.border}` }}>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-bold text-white shrink-0"
                style={{ background: P.olive }}>JT</div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: T.text }}>JustTouch UI</p>
                <p className="text-[10px]" style={{ color: T.textSub }}>v4.0</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0 flex overflow-x-hidden">
          <div className="flex-1 min-w-0 px-4 sm:px-6 lg:px-10 xl:px-12 py-7 sm:py-10 max-w-[1120px] mx-auto">

            <div className="mb-10 sm:mb-12 scroll-mt-32">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-md"
                  style={{ background: `${T.accentDark}18`, color: darkMode ? P.amber : P.olive }}>
                  {currentItem.categoryTitle}
                </span>
                {currentItem.count !== undefined && (
                  <span className="text-[11px] font-medium" style={{ color: T.textMuted }}>
                    {currentItem.count} variants
                  </span>
                )}
              </div>
              <h1 className="text-[30px] sm:text-[38px] font-bold tracking-[-0.025em] leading-tight"
                style={{ color: T.text }}>
                {currentItem.label}
              </h1>
              {currentItem.description && (
                <p className="text-[14px] sm:text-[15px] mt-3 max-w-3xl leading-[1.65]" style={{ color: T.textSub }}>
                  {currentItem.description}
                </p>
              )}
              <div className="mt-6 h-px w-20" style={{ background: T.accentDark }} />
            </div>

            {!['overview', 'app-ui-overview', 'marketing-overview'].includes(activePageId) && (
              <ComponentDocumentation
                id={activePageId}
                name={currentItem.label}
                description={currentItem.description}
                darkMode={darkMode}
              />
            )}

            <ComponentContent
              activePageId={activePageId}
              onSelectPage={navigateDocs}
              onVariantsChange={setOnThisPageItems}
              darkMode={darkMode}
            />

            <div className="mt-16 pt-6 flex items-center justify-between"
              style={{ borderTop: `1px solid ${T.border}` }}>
              {prevItem ? (
                <button onClick={() => navigateDocs(prevItem.id)}
                  className="flex items-center gap-2 text-sm transition hover:opacity-70"
                  style={{ color: T.textSub }}>
                  <ChevronLeft className="w-4 h-4" />
                  <div className="text-left">
                    <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: P.textMuted }}>Previous</p>
                    <p className="font-medium" style={{ color: T.text }}>{prevItem.label}</p>
                  </div>
                </button>
              ) : <div />}
              {nextItem && (
                <button onClick={() => navigateDocs(nextItem.id)}
                  className="flex items-center gap-2 text-sm transition hover:opacity-70"
                  style={{ color: T.textSub }}>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-wider mb-0.5" style={{ color: P.textMuted }}>Next</p>
                    <p className="font-medium" style={{ color: T.text }}>{nextItem.label}</p>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {onThisPageItems.length > 0 && (
            <div className="hidden xl:block docs-right-toc w-52 shrink-0 py-10 pr-5 border-l pl-5"
              style={{ borderColor: T.border }}>
              <OnThisPage items={onThisPageItems} darkMode={darkMode} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
});

export default App;
