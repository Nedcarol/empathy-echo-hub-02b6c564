import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MissionSection from "@/components/home/MissionSection";
import TeamSection from "@/components/home/TeamSection";
import { Heart, Target, Eye } from "lucide-react";

const AboutPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="bg-gradient-hero py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
                About Salama
              </p>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                A Sanctuary for <span className="text-gradient">Healing</span>
              </h1>
              <p className="text-muted-foreground text-lg">
                Salama was born from a deep understanding that African women face unique mental 
                health challenges shaped by cultural expectations, systemic barriers, and the 
                beautiful complexity of navigating multiple identities.
              </p>
            </div>
          </div>
        </section>

        {/* Story */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">Our Story</h2>
                  <div className="space-y-4 text-muted-foreground leading-relaxed">
                    <p>
                      In communities across Africa, mental health conversations are often met with 
                      silence, stigma, or misunderstanding. We saw women struggling alone, afraid 
                      to seek help, and carrying burdens that no one should bear in isolation.
                    </p>
                    <p>
                      Salama was created to change that narrative. We're building a space where 
                      African women can find understanding, access culturally-sensitive resources, 
                      and connect with a community that truly sees them.
                    </p>
                    <p>
                      The name "Salama" means "peace" and "safety" in Swahili—exactly what we 
                      aim to provide for every woman who enters our community.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-6 rounded-2xl bg-card border border-border">
                    <div className="text-3xl font-bold text-gradient mb-2">5,000+</div>
                    <p className="text-muted-foreground text-sm">Women Supported</p>
                  </div>
                  <div className="p-6 rounded-2xl bg-card border border-border">
                    <div className="text-3xl font-bold text-gradient mb-2">12</div>
                    <p className="text-muted-foreground text-sm">African Countries</p>
                  </div>
                  <div className="p-6 rounded-2xl bg-card border border-border">
                    <div className="text-3xl font-bold text-gradient mb-2">24/7</div>
                    <p className="text-muted-foreground text-sm">AI Support</p>
                  </div>
                  <div className="p-6 rounded-2xl bg-card border border-border">
                    <div className="text-3xl font-bold text-gradient mb-2">15+</div>
                    <p className="text-muted-foreground text-sm">Active Circles</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="py-16 md:py-24 bg-card">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
              <div className="p-8 rounded-2xl bg-background border border-border">
                <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center mb-6">
                  <Eye className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="font-display text-2xl font-bold mb-4">Our Vision</h3>
                <p className="text-muted-foreground leading-relaxed">
                  A world where every African woman has access to mental health support that 
                  honors her culture, respects her experiences, and empowers her journey to wellness.
                </p>
              </div>
              <div className="p-8 rounded-2xl bg-background border border-border">
                <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center mb-6">
                  <Target className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="font-display text-2xl font-bold mb-4">Our Mission</h3>
                <p className="text-muted-foreground leading-relaxed">
                  To provide accessible, culturally-sensitive mental health resources and build 
                  supportive communities where African women can heal, grow, and thrive together.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <MissionSection />

        {/* Team */}
        <TeamSection />
      </main>
      
      <Footer />
    </div>
  );
};

export default AboutPage;
