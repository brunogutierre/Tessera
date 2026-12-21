/** Joins class names, skipping empty values: `cx('tes-button', className)`. */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(' ');
}
