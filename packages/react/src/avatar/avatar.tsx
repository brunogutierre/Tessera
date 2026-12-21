'use client';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import { cx } from '../cx.js';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Full name: the accessible name and the source of the initials. */
  name: string;
  src?: string;
  size?: AvatarSize;
  /** Hides the avatar from assistive technology when the name is already shown next to it. */
  decorative?: boolean;
}

const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

function firstGrapheme(word: string | undefined): string {
  if (!word) return '';
  for (const { segment } of graphemes.segment(word)) return segment;
  return '';
}

/** "Ana Maria Souza" → "AS"; "Bruno" → "B". Grapheme aware, so "Émile Zola" → "ÉZ". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const last = words.length > 1 ? firstGrapheme(words[words.length - 1]) : '';
  return (firstGrapheme(words[0]) + last).toLocaleUpperCase();
}

/**
 * A person's picture, or their initials when there is no picture or it fails to load.
 *
 * ```tsx
 * <Avatar name="Ana Souza" src="/people/ana.jpg" />
 * <Avatar name="Ana Souza" decorative />  // when the name is already next to it
 * ```
 */
export function Avatar({
  name,
  src,
  size = 'md',
  decorative = false,
  className,
  ...rest
}: AvatarProps) {
  // The picture that failed, not a flag: a new `src` gets a fresh chance to load.
  const [failedSrc, setFailedSrc] = useState<string>();
  const showImage = !!src && failedSrc !== src;
  return (
    <span
      {...rest}
      className={cx('tes-avatar', className)}
      data-size={size}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? true : undefined}
    >
      {showImage ? (
        <img src={src} alt="" onError={() => setFailedSrc(src)} />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  );
}
