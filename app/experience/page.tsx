import type { Metadata } from 'next';
import ExperiencePage from '@/components/experience/ExperiencePage';

export const metadata: Metadata = {
  title: 'Experience',
  description: 'Where Namish Oberoi has studied, worked and built things so far, newest first.',
};

export default function Page() {
  return <ExperiencePage />;
}
