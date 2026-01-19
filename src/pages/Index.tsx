import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import MissionSection from "@/components/home/MissionSection";
import TeamSection from "@/components/home/TeamSection";
import CirclesPreview from "@/components/home/CirclesPreview";
import ResourcesPreview from "@/components/home/ResourcesPreview";
import CrisisSection from "@/components/home/CrisisSection";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <MissionSection />
        <CirclesPreview />
        <ResourcesPreview />
        <TeamSection />
        <CrisisSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
