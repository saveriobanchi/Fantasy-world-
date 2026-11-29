/**
 * A plate from the Archive: a public-domain illustration in one of the codex's
 * treatments — floating specimen, framed scene, or etching inked in a colour.
 */
import React from 'react';
import { plateUrl, type PlateDef } from '../lib/worlds';

export function Plate({
  plate,
  tint = 'var(--gold)',
  className,
  label,
  eager,
}: {
  plate: PlateDef;
  tint?: string;
  className?: string;
  label?: string;
  eager?: boolean;
}) {
  const url = plateUrl(plate);
  if (plate.kind === 'etch') {
    return (
      <div
        className={`plate plate--etch ${className ?? ''}`}
        style={{ ['--plate' as string]: `url(${url})`, ['--tint' as string]: tint } as React.CSSProperties}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      />
    );
  }
  return (
    <div className={`plate plate--${plate.kind} ${className ?? ''}`} style={{ ['--tint' as string]: tint } as React.CSSProperties}>
      <img src={url} alt={label ?? ''} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    </div>
  );
}
