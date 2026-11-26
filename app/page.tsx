import AppShell from '@/components/AppShell';
import Hero from '@/components/Hero';
import SocialDock from '@/components/SocialDock';
import PitWall from '@/components/pitwall/PitWall';

// The hero, the socials, then the pit wall. Every section opens full screen from a monitor on the wall.
export default function Page() {
  return (
    <AppShell>
      <Hero />
      <SocialDock />
      <PitWall />
    </AppShell>
  );
}
