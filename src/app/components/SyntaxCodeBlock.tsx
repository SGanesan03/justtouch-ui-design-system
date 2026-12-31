import { useMemo } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-scss';

interface SyntaxCodeBlockProps {
  code: string;
  language?: string;
  darkMode?: boolean;
}

function detectLanguage(code: string, requested?: string) {
  if (requested) {
    const normalized = requested.toLowerCase().replace('tsx', 'tsx').replace('typescript', 'typescript');
    if (['tsx', 'jsx', 'typescript', 'javascript', 'json', 'css', 'scss', 'html', 'bash', 'shell'].includes(normalized)) return normalized;
  }
  if (/^\s*(import|export).*?<|<\/?[A-Z]|className=/.test(code)) return 'tsx';
  if (/^\s*(import|export|interface|type|const|let|function)/m.test(code)) return 'typescript';
  if (/^\s*[{[]/.test(code)) return 'json';
  if (/^\s*[.#@][\w-]+\s*[{]/m.test(code)) return 'css';
  return 'typescript';
}

export function SyntaxCodeBlock({ code, language, darkMode = false }: SyntaxCodeBlockProps) {
  const lang = detectLanguage(code, language);
  const prismLang = lang === 'shell' ? 'bash' : lang;
  const grammar = Prism.languages[prismLang] ?? Prism.languages.typescript;
  const source = code || '// No code example provided';
  const highlightedLines = useMemo(() => source.split('\n').map((line) => Prism.highlight(line || ' ', grammar, prismLang)), [source, grammar, prismLang]);

  return (
    <div className="jt-code-viewer" style={{ border: `1px solid ${darkMode ? '#303038' : '#29292F'}`, background: darkMode ? '#141419' : '#18181B' }}>
      <div className="jt-code-viewer-header" style={{ borderBottom: `1px solid ${darkMode ? '#303038' : '#29292F'}`, color: '#D4D4D8' }}>
        <span>{prismLang.toUpperCase()}</span>
        <span>{highlightedLines.length} lines</span>
      </div>
      <pre className="jt-code-block" style={{
        margin: 0,
        minHeight: 96,
        maxWidth: '100%',
        overflowX: 'auto',
        background: darkMode ? '#141419' : '#18181B',
        color: '#F4F4F5',
      }}>
        <code className={`language-${prismLang}`}>
          {highlightedLines.map((line, index) => (
            <span className="jt-code-line" key={index}>
              <span className="jt-code-line-number" aria-hidden="true">{index + 1}</span>
              <span className="jt-code-line-content" dangerouslySetInnerHTML={{ __html: line }} />
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
