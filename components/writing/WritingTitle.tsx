'use client';

import SplitTitle from '@/components/ui/SplitTitle';
import { useLang } from '@/lib/i18n';

/** The animated "Writing" heading, in the visitor's language. */
export default function WritingTitle() {
  const { t } = useLang();
  return <SplitTitle text={t('Writing')} />;
}
