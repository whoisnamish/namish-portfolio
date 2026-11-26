import type { Metadata } from 'next';
import AboutPage from '@/components/about/AboutPage';

export const metadata: Metadata = {
  title: 'About',
  description: 'Namish Oberoi: from India to Japan, Finance at NUCB, tennis, F1 and building things.',
};

export default function Page() {
  return <AboutPage />;
}
