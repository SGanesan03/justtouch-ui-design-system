import { P } from '@justtouch/ui';
import { BASE_VARIANTS_REGISTRY } from '@justtouch/ui';

interface ComponentDocumentationProps {
  id: string;
  name: string;
  description: string;
  darkMode?: boolean;
}

export function ComponentDocumentation({ id, name, description, darkMode = false }: ComponentDocumentationProps) {
  const variants = BASE_VARIANTS_REGISTRY[id] ?? [];
  const border = darkMode ? '#303038' : '#E2E2E6';
  const surface = darkMode ? '#1B1B20' : '#FFFFFF';
  const muted = darkMode ? 'rgb(180, 180, 190)' : '#62626a';
  const text = darkMode ? '#fafafa' : '#18181B';

  return (
    <section className="mb-10" aria-labelledby={`docs-${id}`}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(240px,320px)]">
        <div className="rounded-xl p-5 sm:p-6" style={{ border: `1px solid ${border}`, background: surface }}>
          <h2 id={`docs-${id}`} className="text-base font-semibold" style={{ color: text }}>Component overview</h2>
          <p className="text-sm mt-2 leading-relaxed max-w-3xl" style={{ color: muted }}>{description}</p>
          <p className="text-xs mt-3 leading-relaxed" style={{ color: muted }}>
            Use this component consistently with its documented variant and state. Interactive examples demonstrate the available behavior; they do not imply network or backend functionality.
          </p>
        </div>

        <aside className="rounded-xl p-5" style={{ border: `1px solid ${border}`, background: surface }}>
          <h3 className="text-sm font-semibold" style={{ color: text }}>Public API</h3>
          {getPublicApi(id).length > 0 ? (
            <table className="mt-3 w-full text-left text-xs" role="table">
              <tbody>
                {getPublicApi(id).map((property) => (
                  <tr key={property.property} style={{ borderTop: `1px solid ${border}` }}>
                    <td className="py-2 pr-2 font-mono text-[11px]" style={{ color: text }}>{property.property}</td>
                    <td className="py-2 leading-relaxed" style={{ color: muted }}>{property.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-xs mt-2 leading-relaxed" style={{ color: muted }}>
              The exported React component accepts no public input props. Configure behavior through the documented preview variants and its internal demo state.
            </p>
          )}
        </aside>
      </div>

      {variants.length > 0 && (
        <div className="mt-5 rounded-xl overflow-hidden" style={{ border: `1px solid ${border}`, background: surface }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: border }}>
            <h3 className="text-sm font-semibold" style={{ color: text }}>Available variants</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs" role="table">
              <thead>
                <tr style={{ color: muted }}>
                  <th className="px-5 py-3 font-semibold">Variant</th>
                  <th className="px-5 py-3 font-semibold">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((variant) => (
                  <tr key={variant.id} style={{ borderTop: `1px solid ${border}`, color: text }}>
                    <td className="px-5 py-3 font-mono text-[11px] align-top">{variant.label}</td>
                    <td className="px-5 py-3 leading-relaxed align-top" style={{ color: muted }}>{getVariantPurpose(name, variant.label)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-5 rounded-xl overflow-hidden" style={{ border: `1px solid ${border}`, background: surface }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: border }}>
          <h3 className="text-sm font-semibold" style={{ color: text }}>Preview wrapper API</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs" role="table">
            <thead>
              <tr style={{ color: muted }}>
                <th className="px-5 py-3 font-semibold">Property</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Default</th>
                <th className="px-5 py-3 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody>
              {PREVIEW_WRAPPER_PROPS.map((property) => (
                <tr key={property.property} style={{ borderTop: `1px solid ${border}`, color: text }}>
                  <td className="px-5 py-3 font-mono text-[11px]">{property.property}</td>
                  <td className="px-5 py-3 font-mono text-[11px]" style={{ color: P.oliveMid }}>{property.type}</td>
                  <td className="px-5 py-3 font-mono text-[11px]">{property.defaultValue}</td>
                  <td className="px-5 py-3 leading-relaxed" style={{ color: muted }}>{property.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

const PREVIEW_WRAPPER_PROPS = [
  { property: 'id', type: 'string', defaultValue: '—', description: 'Optional stable anchor used for section navigation.' },
  { property: 'title', type: 'string', defaultValue: 'Required', description: 'Concise heading shown above the preview and in documentation navigation.' },
  { property: 'description', type: 'string', defaultValue: 'Required', description: 'Explains the variant purpose and recommended use case.' },
  { property: 'code', type: 'string', defaultValue: 'Required', description: 'Complete TSX example copied by the code toolbar.' },
  { property: 'children', type: 'ReactNode', defaultValue: 'Required', description: 'Rendered component example inside the preview canvas.' },
  { property: 'darkMode', type: 'boolean', defaultValue: 'false', description: 'Adapts toolbar and canvas styling to the documentation theme.' },
  { property: 'defaultDark', type: 'boolean', defaultValue: 'false', description: 'Starts the local preview canvas in dark mode.' },
] as const;

function getVariantPurpose(componentName: string, variant: string) {
  const lower = variant.toLowerCase();
  if (lower.includes('disabled') || lower.includes('read-only')) return `Demonstrates the unavailable state for ${componentName} and keeps the label visually distinct.`;
  if (lower.includes('error')) return `Shows validation feedback for ${componentName} when the submitted value is invalid.`;
  if (lower.includes('success')) return `Shows successful completion or validation feedback for ${componentName}.`;
  if (lower.includes('size') || lower.includes('small') || lower.includes('large')) return `Demonstrates the supported visual scale for ${componentName}.`;
  if (lower.includes('dark')) return `Demonstrates ${componentName} on a dark surface with readable contrast.`;
  if (lower.includes('icon')) return `Adds contextual visual meaning to ${componentName} without changing its primary behavior.`;
  return `Demonstrates the ${variant} presentation and recommended usage of ${componentName}.`;
}

function getPublicApi(id: string) {
  if (id === 'error-pages' || id === 'error-404-pages') {
    return [{ property: 'onBack', description: 'Required callback invoked when the recovery action returns the user to the overview.' }];
  }
  return [];
}
