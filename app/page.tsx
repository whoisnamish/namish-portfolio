import AppShell from '@/components/AppShell';
import Hero from '@/components/Hero';
import About from '@/components/About';
import SocialDock from '@/components/SocialDock';
import CareerChart from '@/components/CareerChart';
import Projects from '@/components/Projects';
import Now from '@/components/Now';
import Contact from '@/components/Contact';

export default function Page() {
  return (
    <AppShell>
      <Hero />
      <SocialDock />
      <About />
      <CareerChart />
      <Projects />
      <Now />
      <Contact />
    </AppShell>
  );
}
