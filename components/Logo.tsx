'use client';

import { useId, useMemo } from 'react';
import { LOGO_MARKUP, LOGO_VIEWBOX } from '@/lib/logo-markup';

/** Namish's mark. Draws in currentColor; size it with width or height in CSS. */
export default function Logo({ className, title }: { className?: string; title?: string }) {
  const id = useId().replace(/:/g, '');
  const html = useMemo(() => LOGO_MARKUP.replaceAll('__P__', `lg${id}`), [id]);
  return (
    <svg
      className={className}
      viewBox={LOGO_VIEWBOX}
      xmlns="http://www.w3.org/2000/svg"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: (title ? `<title>${title}</title>` : '') + html }}
    />
  );
}
