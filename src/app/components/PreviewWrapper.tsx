import { memo, useState, useCallback, useEffect } from 'react';
import { Monitor, Tablet, Smartphone, Sun, Moon, Code2, Eye, Check, Copy } from 'lucide-react';
import type { ViewMode, Viewport } from '@justtouch/ui';
import { VIEWPORT_WIDTH, VIEWPORT_BUTTONS, VIEW_MODES } from '@constants';
import { useClipboard } from '@hooks';
import { P } from '@justtouch/ui';
import { SyntaxCodeBlock } from './SyntaxCodeBlock';

interface PreviewWrapperProps {
  id?: string;
  title: string;
  description: string;
  code: string;
  children: React.ReactNode;
  defaultDark?: boolean;
  darkMode?: boolean;
}

const VIEWPORT_ICONS: Record<Viewport, React.ElementType> = {
  desktop: Monitor,
  tablet:  Tablet,
  mobile:  Smartphone,
};

export const PreviewWrapper = memo<PreviewWrapperProps>(function PreviewWrapper({
  id, title, description, code, children, defaultDark = false, darkMode,
}) {
  const [viewMode,  setViewMode]  = useState<ViewMode>('preview');
  const [viewport,  setViewport]  = useState<Viewport>('desktop');
  const [localDark, setLocalDark] = useState(defaultDark);
  const [documentDark, setDocumentDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const { copied, copy } = useClipboard();

  const handleCopy      = useCallback(() => copy(code), [copy, code]);
  const toggleLocalDark = useCallback(() => setLocalDark((d) => !d), []);

  const effectiveDarkMode = darkMode ?? documentDark;

  const toolbarBg     = effectiveDarkMode ? '#24242A' : '#F7F7F8';
  const toolbarBorder = effectiveDarkMode ? '#303038' : '#E2E2E6';
  const canvasBorder  = effectiveDarkMode ? '#303038' : '#D9D9DE';
  const titleColor    = effectiveDarkMode ? P.textLight : P.textDark;
  const descriptionColor = effectiveDarkMode ? '#B4B4BE' : '#62626A';

  useEffect(() => {
    setLocalDark(defaultDark);
  }, [defaultDark]);

  useEffect(() => {
    if (darkMode !== undefined) return;
    const observer = new MutationObserver(() => {
      setDocumentDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [darkMode]);

  return (
    <section id={id} className="mb-9 sm:mb-10 scroll-mt-28" aria-label={title}>
      <div className="mb-3">
        <h3 className="text-[16px] font-semibold tracking-[-0.01em]" style={{ color: titleColor }}>{title}</h3>
        <p className="text-[14px] mt-1.5 leading-[1.55] max-w-3xl" style={{ color: descriptionColor }}>{description}</p>
      </div>

      <div className="rounded-[12px] overflow-hidden"
        style={{ border: `1px solid ${canvasBorder}`, background: effectiveDarkMode ? '#1B1B20' : '#FFFFFF' }}>
        <div className="preview-toolbar flex flex-wrap items-center justify-between gap-1 px-2.5 sm:px-3 min-h-[44px] py-1"
          style={{ borderBottom: `1px solid ${toolbarBorder}`, background: toolbarBg }}>
          <div className="flex items-stretch h-9" role="group" aria-label="Preview view mode">
            {VIEW_MODES.map((mode) => (
              <button key={mode} type="button"
                onClick={() => setViewMode(mode)}
                aria-pressed={viewMode === mode}
                className="inline-flex min-h-9 items-center gap-1.5 px-2.5 sm:px-3 text-xs font-medium transition border-b-2"
                style={{
                  borderColor: viewMode === mode ? (effectiveDarkMode ? '#C77CA5' : P.olive) : 'transparent',
                  color: viewMode === mode ? (effectiveDarkMode ? '#E0A4C3' : P.olive) : (effectiveDarkMode ? '#C1C1C9' : '#62626A'),
                  background: 'transparent',
                }}>
                {mode === 'preview' ? <Eye className="w-3.5 h-3.5" aria-hidden="true" /> : <Code2 className="w-3.5 h-3.5" aria-hidden="true" />}
                {mode === 'preview' ? 'Preview' : 'Code'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-0.5">
            {viewMode === 'preview' && (
              <>
                <div className="flex items-center" role="group" aria-label="Preview viewport">
                  {VIEWPORT_BUTTONS.map(({ key, label }) => {
                    const Icon = VIEWPORT_ICONS[key];
                    return (
                      <button key={key} type="button" onClick={() => setViewport(key)}
                        title={label} aria-label={label} aria-pressed={viewport === key}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-md transition"
                        style={{ color: viewport === key ? (effectiveDarkMode ? '#E0A4C3' : P.olive) : (effectiveDarkMode ? '#C1C1C9' : '#62626A'), background: viewport === key ? (effectiveDarkMode ? '#C77CA518' : `${P.olive}12`) : 'transparent' }}>
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
                <button type="button" onClick={toggleLocalDark}
                  aria-label={localDark ? 'Use light preview' : 'Use dark preview'}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-md transition"
                  style={{ color: localDark ? P.amberDark : P.textMuted }}>
                  {localDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
                </button>
              </>
            )}
            <button type="button" onClick={handleCopy}
              aria-label={copied ? 'Code copied' : 'Copy code'}
              className="inline-flex items-center justify-center gap-1.5 min-h-9 px-2.5 rounded-md text-xs font-medium transition"
              style={{
                background: copied ? P.successBg : `${P.amberDark}18`,
                color: copied ? P.success : P.amberDark,
              }}>
              {copied ? <><Check className="w-3.5 h-3.5" aria-hidden="true" /> <span className="hidden sm:inline">Copied</span></> : <><Copy className="w-3.5 h-3.5" aria-hidden="true" /> <span className="hidden sm:inline">Copy</span></>}
            </button>
          </div>
        </div>

        {viewMode === 'preview' ? (
          <div className={`${localDark ? 'dark' : ''} p-3 sm:p-4 lg:p-5 overflow-x-auto`} style={{ background: localDark ? '#111216' : '#F6F6F7' }}>
            <div className={`preview-content ${VIEWPORT_WIDTH[viewport]} min-w-0 rounded-[10px] overflow-hidden transition-all duration-200`}
              style={{
                border: `1px solid ${localDark ? '#303038' : '#E2E2E6'}`,
                background: localDark ? '#1B1B20' : '#FFFFFF',
                color: localDark ? P.textLight : P.textDark,
              }}>
              {children}
            </div>
          </div>
        ) : (
          <div className="max-w-full overflow-x-auto p-3 sm:p-4" style={{ background: effectiveDarkMode ? '#141419' : '#202023' }}>
            <SyntaxCodeBlock code={code} language="tsx" darkMode={effectiveDarkMode} />
          </div>
        )}
      </div>
    </section>
  );
});
