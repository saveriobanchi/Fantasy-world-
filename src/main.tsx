import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/base.css';
import './styles/art.css';
import './styles/features.css';
import './styles/frame.css';
import './styles/book.css';
import './styles/front.css';
import './styles/gathering.css';
import './styles/spread.css';
import './styles/instruments.css';

// Material textures and ornaments resolve beside the page (dev, build and hosted copies alike).
const root = document.documentElement.style;
const tex: Record<string, string> = {
  '--tex-gold': 'textures/goldleaf.webp',
  '--tex-washi': 'textures/washi.webp',
  '--tex-lacquer': 'textures/lacquer.webp',
  '--tex-craze': 'textures/crazing.webp',
  '--tex-marble-end': 'textures/marble-seal.webp',
  '--tex-marble-ink': 'textures/marble-ink.webp',
  '--orn-h2': 'ornaments/ornament7.svg',
};
for (const [k, v] of Object.entries(tex)) root.setProperty(k, `url(${v})`);

createRoot(document.getElementById('root')!).render(<App />);
