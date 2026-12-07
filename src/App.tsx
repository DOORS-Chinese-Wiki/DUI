import { useState } from 'react';
import { SoundProvider } from './components';
import { DocumentationIntro, DocumentationSection, DocumentationShell } from './docs/Documentation';
import { docOrder } from './docs/catalog';

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(false);

  return (
    <SoundProvider enabled={soundEnabled} volume={0.38}>
      <DocumentationShell
        actions={
          <m3e-button
            variant={soundEnabled ? 'filled' : 'tonal'}
            size="small"
            shape="rounded"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? '关闭交互音效' : '开启交互音效'}
            onClick={() => setSoundEnabled(enabled => !enabled)}
          >
            <m3e-icon slot="icon" name={soundEnabled ? 'volume_up' : 'volume_off'} />
            {soundEnabled ? '音效开' : '音效关'}
          </m3e-button>
        }
      >
        <DocumentationIntro />
        {docOrder.map(id => (
          <DocumentationSection key={id} id={id} />
        ))}
      </DocumentationShell>
    </SoundProvider>
  );
}
