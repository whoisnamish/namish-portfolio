/** Polite screen reader announcement, visually hidden. */
export function LiveRegion({ message }: { message: string }) {
  return (
    <span className="sr-only" aria-live="polite" aria-atomic="true">
      {message}
    </span>
  );
}
