const team = [
  {
    initials: "DAO",
    name: "Dr. Amina Okonkwo",
    role: "Founder & Clinical Director",
    description: "Clinical psychologist with 15+ years of experience in culturally-responsive care.",
  },
  {
    initials: "ZM",
    name: "Zainab Mensah",
    role: "Community Lead",
    description: "Mental health advocate dedicated to destigmatizing conversations about wellness.",
  },
  {
    initials: "FN",
    name: "Fatima Ndegwa",
    role: "Head of Partnerships",
    description: "Building bridges between communities and mental health resources across Africa.",
  },
];

const TeamSection = () => {
  return (
    <section className="py-20 md:py-28 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
            Meet Our Team
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold">
            Dedicated professionals committed to transforming mental health care
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {team.map(({ initials, name, role, description }) => (
            <div
              key={name}
              className="group text-center p-8 rounded-2xl bg-background border border-border hover:shadow-elevated transition-all duration-300"
            >
              <div className="w-20 h-20 rounded-full bg-gradient-primary flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <span className="text-xl font-bold text-primary-foreground">{initials}</span>
              </div>
              <h3 className="font-display text-xl font-semibold mb-1">{name}</h3>
              <p className="text-primary font-medium text-sm mb-4">{role}</p>
              <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
