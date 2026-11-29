/**
 * A plate tipped into the codex under a tissue guard. The tissue is bound at
 * the gutter edge; hovering (or pressing the corner) lifts it to show the plate.
 */
import React, { useState } from 'react';
import { Plate } from './Plate';
import type { PlateDef } from '../lib/worlds';

export function TippedPlate({
  plate,
  number,
  caption,
  credit,
  bound = 'left',
  tint,
  eager,
  className = '',
  children,
}: {
  plate?: PlateDef;
  number: string;
  caption: React.ReactNode;
  credit?: string;
  bound?: 'left' | 'right';
  tint?: string;
  eager?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const [lifted, setLifted] = useState(false);
  return (
    <figure className={`tipped tipped--${bound} ${lifted ? 'is-lifted' : ''} ${plate ? `tipped--${plate.kind}` : 'tipped--art'} ${className}`}>
      <div className="tipped__leaf">
        <div className="tipped__plate">{plate ? <Plate plate={plate} tint={tint} eager={eager} /> : children}</div>
        <div className="tissue" aria-hidden="true">
          <span className="tissue__caption">
            Plate {number}. {caption}
          </span>
        </div>
        <button type="button" className="tissue__tab" aria-pressed={lifted} onClick={() => setLifted((v) => !v)}>
          <span className="visually-hidden">{lifted ? 'Lay the tissue back over the plate' : 'Lift the tissue from the plate'}</span>
        </button>
      </div>
      <figcaption>
        <span className="tipped__num sc">Plate {number}</span> <span className="tipped__cap">{caption}</span>
        {credit ? <span className="tipped__credit">{credit}</span> : null}
      </figcaption>
    </figure>
  );
}

/** Where each plate in the Archive came from, for honest captions. */
export function plateCredit(file: string): string {
  if (file.startsWith('h-')) return 'After Ernst Haeckel, Kunstformen der Natur (1904).';
  if (file.startsWith('d-')) return 'After an engraving by Gustave Doré.';
  return '';
}
