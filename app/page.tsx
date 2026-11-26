import AppShell from '@/components/AppShell';
import Hero from '@/components/Hero';
import About from '@/components/About';
import CareerChart from '@/components/CareerChart';
import Projects from '@/components/Projects';
import Now from '@/components/Now';
import Contact from '@/components/Contact';

export default function Page() {
  return (
    <AppShell>
      <Hero />
      <About />
      <CareerChart />
      <Projects />
      <Now />
      <Contact />
    </AppShell>
  );
}
