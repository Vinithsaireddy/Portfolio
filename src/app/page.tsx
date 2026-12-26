import { Hero } from "@/components/Hero";
import { Showcase } from "@/components/showcase/Showcase";
import { Process } from "@/components/Process";
import { Skills } from "@/components/Skills";
import { Experience } from "@/components/Experience";
import { Learning } from "@/components/Learning";
import { Contact } from "@/components/Contact";

export default function Home() {
  return (
    <main>
      <Hero />
      <Showcase />
      <Process />
      <Skills />
      <Experience />
      <Learning />
      <Contact />
    </main>
  );
}
