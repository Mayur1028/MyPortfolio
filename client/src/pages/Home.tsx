import { useProfile } from "../hooks/useProfile";
import Hero from "../components/sections/Hero";
import About from "../components/sections/About";
import SkillsSection from "../components/sections/Skills";
import ExperienceSection from "../components/sections/Experience";
import EducationSection from "../components/sections/Education";
import ProjectsSection from "../components/sections/Projects";
import StoreSection from "../components/sections/Store";
import BlogSection from "../components/sections/Blog";
import ContactSection from "../components/sections/Contact";

import { useEffect } from "react";
import { setSeo } from "../utils/seo";

export default function Home() {
  const { data: profile } = useProfile();

  const showStore = !profile || profile.showStore !== false;
  const showBlog = !profile || profile.showBlog !== false;

  // Derive backgrounds based on which sections are visible.
  // Fixed sequence (bg-page → bg-card alternating after Projects):
  // Projects=bg-page → Store=bg-card → Blog=bg-page → Contact=bg-card → Footer=bg-page
  // When sections are hidden the next one must flip.

  let blogBg = "var(--bg-page)";
  let contactBg = "var(--bg-card)";

  if (!showStore && !showBlog) {
    // Both hidden: Contact directly follows Projects (bg-page) → bg-card
    contactBg = "var(--bg-card)";
  } else if (!showStore && showBlog) {
    // Store hidden: Blog takes its slot → bg-card
    blogBg = "var(--bg-card)";
    contactBg = "var(--bg-page)";
  } else if (showStore && !showBlog) {
    // Blog hidden: Contact follows Store (bg-card) → bg-page
    contactBg = "var(--bg-page)";
  }
  // else both visible: defaults above are correct

  useEffect(() => {
    setSeo({
      title: "MayursDev | Software Developer",
      description:
        "Software developer portfolio — projects, tutorials, and insights.",
      type: "website",
      url: window.location.href,
      image: "https://mayursdev.online/social-preview.jpg",
    });
  }, []);

  return (
    <>
      <Hero />

      <About />
      <SkillsSection />
      <ExperienceSection />
      <EducationSection />
      <ProjectsSection />

      {showStore && <StoreSection />}

      {showBlog && (
        <div style={{ background: blogBg }}>
          <BlogSection />
        </div>
      )}

      <div style={{ background: contactBg }}>
        <ContactSection />
      </div>
    </>
  );
}
