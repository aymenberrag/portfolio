import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Hero } from "@/sections/Hero";
import { StatsStrip } from "@/sections/StatsStrip";
import { ArchitectureDiagram } from "@/sections/ArchitectureDiagram";
import { Projects } from "@/sections/Projects";
import { Skills } from "@/sections/Skills";
import { Services } from "@/sections/Services";
import { Experience } from "@/sections/Experience";
import { Contact } from "@/sections/Contact";

export function PublicPortfolio() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <a
        href="#top"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-signal focus:px-4 focus:py-2 focus:text-bg"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <StatsStrip />
        <ArchitectureDiagram />
        <Projects />
        <Skills />
        <Services />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
