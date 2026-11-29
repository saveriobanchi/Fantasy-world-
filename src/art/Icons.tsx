/** World icons (game-icons, CC BY 3.0) and interface icons (Phosphor, MIT). */
import React from 'react';
import { GAME, UI } from './icon-data';

export function GIcon({ name, size = 24, className, title }: { name: string; size?: number; className?: string; title?: string }) {
  const body = GAME[name];
  if (!body) return null;
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="currentColor"
      className={`gicon ${className ?? ''}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

export function UIcon({ name, size = 20, className, title }: { name: string; size?: number; className?: string; title?: string }) {
  const body = UI[name];
  if (!body) return null;
  return (
    <svg
      viewBox="0 0 256 256"
      width={size}
      height={size}
      className={`uicon ${className ?? ''}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}
