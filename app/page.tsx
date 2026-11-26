import AppShell from '@/components/AppShell';
import Hero from '@/components/Hero';
import SocialDock from '@/components/SocialDock';
import Cards from '@/components/cards/Cards';

// The hero, the socials, then every project as a big card.
export default function Page() {
  return (
    <AppShell>
      <Hero />
      <SocialDock />
      <Cards />
    </AppShell>
  );
}
