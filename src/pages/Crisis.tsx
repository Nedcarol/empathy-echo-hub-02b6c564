import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Phone, Heart, ExternalLink, MessageCircle, Shield } from "lucide-react";

const helplines = [
  { country: "Kenya", org: "Befrienders Kenya", phone: "0800 723 253", hours: "24/7" },
  { country: "South Africa", org: "SADAG", phone: "0800 567 567", hours: "24/7" },
  { country: "Nigeria", org: "SURPIN", phone: "+234 806 210 6493", hours: "24/7" },
  { country: "Ghana", org: "Ghana Mental Health", phone: "+233 302 662 431", hours: "Mon-Fri" },
  { country: "Uganda", org: "Befrienders Uganda", phone: "+256 800 21 21 21", hours: "24/7" },
  { country: "Tanzania", org: "TAPP", phone: "+255 222 760 641", hours: "Mon-Fri" },
];

const tips = [
  {
    title: "You are not alone",
    description: "Many people have felt this way and found their way through. Help is available.",
  },
  {
    title: "These feelings can pass",
    description: "Crisis moments are temporary, even when they don't feel that way. Hold on.",
  },
  {
    title: "Reach out to someone",
    description: "Whether it's a hotline, friend, or family member - connection helps.",
  },
  {
    title: "You matter",
    description: "Your life has value and meaning. The world needs you here.",
  },
];

const CrisisPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="bg-gradient-to-b from-primary/10 to-background py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 text-accent mb-6">
                <Heart className="w-4 h-4" />
                <span className="text-sm font-medium">You Matter</span>
              </div>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                You Are Not <span className="text-gradient">Alone</span>
              </h1>
              <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
                If you're having thoughts of ending your life, please know that help is available. 
                These feelings can pass, and there are people who want to support you through this.
              </p>
            </div>
          </div>
        </section>

        {/* Emergency CTA */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto bg-card rounded-2xl border border-primary/20 p-6 md:p-8 shadow-elevated text-center">
              <h2 className="font-display text-2xl font-bold mb-4">Need to talk right now?</h2>
              <p className="text-muted-foreground mb-6">
                Trained counselors are available 24/7. Your call is free and confidential.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="hero" size="lg" asChild>
                  <a href="tel:0800723253">
                    <Phone className="w-5 h-5" /> Call Helpline Now
                  </a>
                </Button>
                <Button variant="heroOutline" size="lg" asChild>
                  <a href="/companion">
                    <MessageCircle className="w-5 h-5" /> Talk to AI Companion
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Tips */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-center mb-10">
                Remember This
              </h2>
              <div className="grid sm:grid-cols-2 gap-6">
                {tips.map(({ title, description }) => (
                  <div
                    key={title}
                    className="p-6 rounded-2xl bg-gradient-card border border-border"
                  >
                    <h3 className="font-display text-lg font-semibold mb-2 text-primary">{title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Helplines */}
        <section className="py-12 md:py-16 bg-card">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="font-display text-2xl md:text-3xl font-bold mb-4">
                  Crisis Helplines Across Africa
                </h2>
                <p className="text-muted-foreground">
                  Free, confidential support from trained counselors in your region.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {helplines.map(({ country, org, phone, hours }) => (
                  <a
                    key={country}
                    href={`tel:${phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-4 p-4 rounded-xl bg-background border border-border hover:border-primary hover:shadow-soft transition-all group"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold group-hover:text-primary transition-colors">{country}</p>
                      <p className="text-sm text-muted-foreground truncate">{org}</p>
                      <p className="text-sm font-medium text-primary">{phone}</p>
                      <p className="text-xs text-muted-foreground">{hours}</p>
                    </div>
                  </a>
                ))}
              </div>

              <div className="mt-10 text-center">
                <Button variant="heroOutline" size="lg" asChild>
                  <a
                    href="https://www.befrienders.org/find-a-helpline"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Find More International Helplines <ExternalLink className="w-4 h-4 ml-2" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Safety */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-primary flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="font-display text-2xl font-bold mb-4">Your Safety Matters</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you or someone you know is in immediate danger, please call emergency services 
                in your country right away. You deserve to be safe, and help is available.
              </p>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default CrisisPage;
