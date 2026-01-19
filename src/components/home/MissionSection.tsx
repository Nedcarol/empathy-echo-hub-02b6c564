import { Heart, Users, Sparkles, Accessibility } from "lucide-react";

const values = [
  {
    icon: Heart,
    title: "Compassion First",
    description: "We lead with empathy, understanding that every journey to wellness is unique and deserving of respect.",
  },
  {
    icon: Users,
    title: "Community Driven",
    description: "Building safe spaces where African women can connect, share, and heal together without judgment.",
  },
  {
    icon: Sparkles,
    title: "Culturally Sensitive",
    description: "Honoring African traditions while providing modern mental health support that respects cultural contexts.",
  },
  {
    icon: Accessibility,
    title: "Accessible Care",
    description: "Breaking barriers to mental health support through technology and community-based approaches.",
  },
];

const MissionSection = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
            Our Mission
          </p>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Supporting African Women's Mental Health Journey
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Salama was born from a deep understanding that African women face unique mental health 
            challenges shaped by cultural expectations, systemic barriers, and the beautiful complexity 
            of navigating multiple identities.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {values.map(({ icon: Icon, title, description }, index) => (
            <div
              key={title}
              className="group p-6 rounded-2xl bg-gradient-card border border-border hover:shadow-elevated transition-all duration-300 hover:-translate-y-1"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <Icon className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="font-display text-xl font-semibold mb-3">{title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MissionSection;
