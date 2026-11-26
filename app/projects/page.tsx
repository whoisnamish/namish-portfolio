import type { Metadata } from 'next';
import ProjectIndex from '@/components/projects/ProjectIndex';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Every project Namish Oberoi is working on, one card each.',
};

export default function Page() {
  return <ProjectIndex />;
}
