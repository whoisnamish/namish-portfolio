import Hero from '@/components/Hero';
import SocialDock from '@/components/SocialDock';
import Cards from '@/components/cards/Cards';
import ExperienceStrip from '@/components/experience/ExperienceStrip';

// The highlight reel: hero, socials, every project as a big card, then the latest experience.
export default function Page() {
  return (
    <>
      <Hero />
      <SocialDock />
      <Cards />
      <ExperienceStrip />
    </>
  );
}
