import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Users, MessageCircle, Calendar, ArrowRight } from "lucide-react";

const circles = [
  {
    name: "Healing Together",
    members: 234,
    description: "A space for sharing and processing difficult experiences with understanding peers.",
    color: "from-primary to-accent",
    nextMeeting: "Tomorrow, 7 PM",
  },
  {
    name: "Career & Purpose",
    members: 189,
    description: "Navigate professional challenges while maintaining your mental wellness.",
    color: "from-accent to-primary",
    nextMeeting: "Thursday, 6 PM",
  },
  {
    name: "Motherhood Circle",
    members: 312,
    description: "Support for mothers at all stages, from expectant to experienced.",
    color: "from-primary/80 to-accent/80",
    nextMeeting: "Saturday, 10 AM",
  },
];

const CirclesPreview = () => {
  return (
    <section className="py-20 md:py-28 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent" />
      
      <div className="container mx-auto px-4 relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div className="max-w-2xl">
            <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
              Circles & Communities
            </p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Find Your Circle
            </h2>
            <p className="text-muted-foreground text-lg">
              Join supportive communities where African women come together to share, heal, and grow.
            </p>
          </div>
          <Button variant="heroOutline" size="lg" className="mt-6 md:mt-0" asChild>
            <Link to="/circles">
              View All Circles <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {circles.map(({ name, members, description, color, nextMeeting }) => (
            <Link
              key={name}
              to="/circles"
              className="group p-6 rounded-2xl bg-card border border-border hover:shadow-elevated transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                <Users className="w-8 h-8 text-primary-foreground" />
              </div>
              
              <h3 className="font-display text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                {name}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                {description}
              </p>
              
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <div className="flex items-center gap-2 text-sm">
                  <MessageCircle className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground">{members} members</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground">{nextMeeting}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CirclesPreview;
