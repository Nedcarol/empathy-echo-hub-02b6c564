import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BookOpen, Heart, Users, ArrowRight, ExternalLink } from "lucide-react";

const resourceCategories = [
  {
    icon: BookOpen,
    title: "Mental Health Articles",
    description: "Evidence-based resources tailored for African women's experiences.",
    items: [
      { title: "Understanding Anxiety in Cultural Context", type: "Article" },
      { title: "Navigating Depression: A Guide for African Women", type: "Guide" },
      { title: "Breaking the Silence: Mental Health in African Families", type: "Article" },
      { title: "Healing from Generational Trauma", type: "Workshop" },
    ],
  },
  {
    icon: Heart,
    title: "Self-Care Tips",
    description: "Practical wellness strategies rooted in both modern and traditional practices.",
    items: [
      { title: "Daily Mindfulness Practices", type: "Guide" },
      { title: "African Wellness Rituals for Modern Life", type: "Article" },
      { title: "Journaling for Emotional Release", type: "Template" },
      { title: "Setting Boundaries with Love", type: "Workshop" },
    ],
  },
  {
    icon: Users,
    title: "Community Support",
    description: "Connect with others who understand your journey and share your experiences.",
    items: [
      { title: "Weekly Virtual Support Circles", type: "Event" },
      { title: "Peer Mentorship Program", type: "Program" },
      { title: "Private Community Forum", type: "Community" },
      { title: "Sister-to-Sister Network", type: "Network" },
    ],
  },
];

const ResourcesPreview = () => {
  return (
    <section className="py-20 md:py-28 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
            Resources
          </p>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            Tools for Your Wellness Journey
          </h2>
          <p className="text-muted-foreground text-lg">
            Curated resources designed specifically for African women, combining professional 
            mental health guidance with culturally-relevant approaches to healing.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {resourceCategories.map(({ icon: Icon, title, description, items }) => (
            <div
              key={title}
              className="bg-background rounded-2xl border border-border overflow-hidden hover:shadow-elevated transition-all duration-300"
            >
              <div className="p-6 border-b border-border">
                <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display text-xl font-semibold mb-2">{title}</h3>
                <p className="text-muted-foreground text-sm">{description}</p>
              </div>
              
              <ul className="divide-y divide-border">
                {items.map(({ title: itemTitle, type }) => (
                  <li key={itemTitle}>
                    <Link
                      to="/resources"
                      className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors group"
                    >
                      <span className="text-sm font-medium group-hover:text-primary transition-colors">
                        {itemTitle}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground">
                        {type}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              
              <div className="p-4 border-t border-border">
                <Button variant="ghost" size="sm" className="w-full" asChild>
                  <Link to="/resources">
                    View All Resources <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ResourcesPreview;
