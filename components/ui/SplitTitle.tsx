'use client';

import { motion, useReducedMotion } from 'motion/react';

/**
 * A word whose letters rise in and unblur one after another the first time it scrolls into view.
 * Screen readers get the whole word once; the letters themselves are hidden from them.
 */
export default function SplitTitle({ text, letterClassName }: { text: string; letterClassName?: string }) {
  const reduce = useReducedMotion();
  return (
    <>
      <span className="sr-only">{text}</span>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className={letterClassName}
          style={{ display: 'inline-block', whiteSpace: 'pre' }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: '0.6em', filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, amount: 0.6 }}
          transition={reduce ? { duration: 0.3 } : { type: 'spring', bounce: 0, duration: 0.8, delay: i * 0.045 }}
        >
          {ch}
        </motion.span>
      ))}
    </>
  );
}
