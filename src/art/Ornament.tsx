/**
 * Vintage ornaments (public domain, traced to vector by WelshPixie, CC0) used
 * as CSS masks, so they can be inked in gold leaf, any pigment or plain ink.
 */
import React from 'react';

const RATIO: Record<string, number> = {
  divider16: 18.9 / 210.6, divider27: 275.8 / 63.8, divider29: 216.2 / 40.7, divider30: 86.8 / 273, divider32: 151.1 / 55.7,
  divider33: 151.3 / 56.8, divider37: 289.6 / 91.3, divider4: 296.5 / 104.8, divider40: 210.1 / 34.4, frame10: 90.3 / 178.4,
  frame15: 190.6 / 121.7, frame16: 96.8 / 146.3, frame28: 64.9 / 62.4, frame33: 169.1 / 175.6, frame34: 258.7 / 327.2,
  ornament22: 1, ornament23: 210 / 207.2, ornament24: 92.8 / 91.4, ornament25: 1, ornament29: 71.1 / 34.7, ornament38: 129.3 / 67.3,
  ornament41: 216.8 / 214.5, ornament45: 280.4 / 161.8, ornament46: 157.6 / 111.2, ornament60: 80.9 / 47.8, ornament61: 83.2 / 50.8,
  ornament7: 67.2 / 31.2,
};

export type Ink = 'gold' | 'ink' | 'world' | 'seal' | 'pale';

export function Orn({
  name,
  width,
  height,
  ink = 'gold',
  className,
  style,
}: {
  name: string;
  width?: number | string;
  height?: number | string;
  ink?: Ink;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ratio = RATIO[name] ?? 1;
  const st: React.CSSProperties = {
    ['--orn' as string]: `url(ornaments/${name}.svg)`,
    aspectRatio: String(ratio),
    width: width ?? (height === undefined ? '100%' : undefined),
    height,
    ...style,
  };
  return <span className={`orn orn--${ink} ${className ?? ''}`} style={st} aria-hidden="true" />;
}
