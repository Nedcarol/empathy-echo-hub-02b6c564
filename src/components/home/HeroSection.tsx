import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Shield, Clock, Users } from "lucide-react";
import heroImage from "@/assets/hero-woman.jpg";

const HeroSection = () => {
  const features = [
    { icon: Shield, label: "100% Anonymous" },
    { icon: Clock, label: "AI Support 24/7" },
    { icon: Users, label: "Community Driven" },
  ];

  return (
    <section className="relative min-h-screen flex items-center pt-20 bg-gradient-hero overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-1/4 left-10 w-64 h-64 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 rounded-full bg-accent/5 blur-3xl" />
      
      <div className="container mx-auto px-4 py-12 md:py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div className="space-y-8 animate-fade-in-up">
            <div>
              <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
                A safe space for African women
              </p>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                You deserve to be{" "}
                <span className="text-gradient">heard</span>
              </h1>
            </div>
            
            <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
              Salama is a quiet, judgment-free space where you can breathe, express yourself, 
              and find comfort. You're not alone here — we're walking this journey together.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="hero" size="xl" asChild>
                <Link to="/companion">Talk to AI Companion</Link>
              </Button>
              <Button variant="heroOutline" size="xl" asChild>
                <Link to="/resources">View Resources</Link>
              </Button>
            </div>

            {/* Feature badges */}
            <div className="flex flex-wrap gap-4 pt-4">
              {features.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-card shadow-soft border border-border"
                >
                  <Icon className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative animate-fade-in-up animation-delay-200">
            <div className="relative rounded-3xl overflow-hidden shadow-elevated">
              <img
                src={heroImage}
                alt="African woman feeling at peace"
                className="w-full h-auto object-cover aspect-[4/3]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
            </div>
            
            {/* Floating card */}
            <div className="absolute -bottom-6 -left-6 bg-card rounded-2xl p-4 shadow-elevated border border-border animate-float">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-semibold">5,000+</p>
                  <p className="text-sm text-muted-foreground">Women Supported</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
