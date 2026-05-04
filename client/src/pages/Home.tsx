// src/pages/Home.tsx — assembles all portfolio sections
import Hero from "../components/sections/Hero";
import About from "../components/sections/About";
import SkillsSection from "../components/sections/Skills";
import ExperienceSection from "../components/sections/Experience";
import EducationSection from "../components/sections/Education";
import ProjectsSection from "../components/sections/Projects";
import StoreSection from "../components/sections/Store";
import BlogSection from "../components/sections/Blog";
import ContactSection from "../components/sections/Contact";
import { useProfile } from "../hooks/useProfile";

export default function Home() {
  const { data: profile } = useProfile();
  return (
    <>
      <Hero />
      <About />
      <SkillsSection />
      <ExperienceSection />
      <EducationSection />
      <ProjectsSection />
      {profile?.showStore !== false && <StoreSection />}
      {profile?.showBlog !== false && <BlogSection />}
      <ContactSection />
    </>
  );
}
