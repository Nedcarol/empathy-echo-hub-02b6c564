import { Linkedin, Twitter, Instagram } from "lucide-react";

const founder = {
  initials: "NS",
  name: "Neddy Sigey",
  role: "Founder & CEO",
  description: "Full-stack digital marketer and passionate women's ambassador. A solo entrepreneur on a mission to create safe spaces for African women's mental wellness—because every woman deserves support, understanding, and a community that truly sees her.",
  socials: {
    linkedin: "https://linkedin.com/in/neddysigey",
    twitter: "https://twitter.com/neddysigey",
    instagram: "https://instagram.com/neddysigey",
  },
};

const TeamSection = () => {
  return (
    <section className="py-20 md:py-28 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
            Meet The Founder
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold">
            One woman's vision to transform mental health support for African women
          </h2>
        </div>

        <div className="max-w-md mx-auto">
          <div className="group text-center p-10 rounded-2xl bg-background border border-border hover:shadow-elevated transition-all duration-300">
            <div className="w-24 h-24 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
              <span className="text-2xl font-bold text-primary-foreground">{founder.initials}</span>
            </div>
            <h3 className="font-display text-2xl font-semibold mb-2">{founder.name}</h3>
            <p className="text-primary font-medium text-sm mb-4">{founder.role}</p>
            <p className="text-muted-foreground leading-relaxed">{founder.description}</p>
            
            {/* Social Links */}
            <div className="flex justify-center gap-4 mt-6">
              <a
                href={founder.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href={founder.socials.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href={founder.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-muted flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
            </div>
            
            <div className="mt-6 pt-6 border-t border-border">
              <p className="text-xs text-muted-foreground italic">
                "I may not have a clinical background, but I have lived experience, empathy, and an unwavering commitment to creating change. Salama is proof that you don't need to be an expert to start a movement—you just need to care deeply."
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
