import type { ComponentType } from 'react';
import type { createRoot } from 'react-dom/client';

export function defineRoot(create: typeof createRoot, App: ComponentType) {
  create(document.getElementById('root')!).render(<App />);
}
