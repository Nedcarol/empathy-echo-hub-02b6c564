import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import MissionSection from "@/components/home/MissionSection";
import TeamSection from "@/components/home/TeamSection";
import CirclesPreview from "@/components/home/CirclesPreview";
import ResourcesPreview from "@/components/home/ResourcesPreview";
import CompanionCTA from "@/components/home/CompanionCTA";
import CrisisSection from "@/components/home/CrisisSection";
import ContactSection from "@/components/home/ContactSection";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <MissionSection />
        <CirclesPreview />
        <ResourcesPreview />
        <CompanionCTA />
        <TeamSection />
        <CrisisSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
