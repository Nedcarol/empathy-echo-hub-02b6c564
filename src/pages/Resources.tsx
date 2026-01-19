import { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { BookOpen, Heart, Users, Video, FileText, Calendar, Search, ExternalLink, Play, Download } from "lucide-react";

const resources = [
  {
    id: 1,
    title: "Understanding Anxiety in Cultural Context",
    description: "Explore how cultural expectations and experiences shape anxiety in African women.",
    type: "Article",
    category: "Mental Health",
    icon: FileText,
    readTime: "8 min read",
  },
  {
    id: 2,
    title: "Navigating Depression: A Guide for African Women",
    description: "A comprehensive guide to recognizing and managing depression with culturally-sensitive approaches.",
    type: "Guide",
    category: "Mental Health",
    icon: BookOpen,
    readTime: "15 min read",
  },
  {
    id: 3,
    title: "Breaking the Silence: Mental Health in African Families",
    description: "How to start conversations about mental health with family members.",
    type: "Article",
    category: "Mental Health",
    icon: FileText,
    readTime: "6 min read",
  },
  {
    id: 4,
    title: "Healing from Generational Trauma",
    description: "A video workshop on understanding and healing intergenerational wounds.",
    type: "Workshop",
    category: "Healing",
    icon: Video,
    readTime: "45 min video",
  },
  {
    id: 5,
    title: "Daily Mindfulness Practices",
    description: "Simple mindfulness exercises you can incorporate into your daily routine.",
    type: "Guide",
    category: "Self-Care",
    icon: Heart,
    readTime: "10 min read",
  },
  {
    id: 6,
    title: "African Wellness Rituals for Modern Life",
    description: "Traditional wellness practices adapted for contemporary living.",
    type: "Article",
    category: "Self-Care",
    icon: FileText,
    readTime: "7 min read",
  },
  {
    id: 7,
    title: "Journaling for Emotional Release",
    description: "Downloadable journaling templates for processing emotions and self-reflection.",
    type: "Template",
    category: "Self-Care",
    icon: Download,
    readTime: "Template",
  },
  {
    id: 8,
    title: "Setting Boundaries with Love",
    description: "Learn to set healthy boundaries while maintaining your relationships.",
    type: "Workshop",
    category: "Growth",
    icon: Video,
    readTime: "30 min video",
  },
  {
    id: 9,
    title: "Weekly Virtual Support Circles",
    description: "Join our moderated support circles every week for community healing.",
    type: "Event",
    category: "Community",
    icon: Calendar,
    readTime: "Ongoing",
  },
  {
    id: 10,
    title: "Peer Mentorship Program",
    description: "Connect with a trained peer mentor who understands your journey.",
    type: "Program",
    category: "Community",
    icon: Users,
    readTime: "6 weeks",
  },
];

const categories = ["All", "Mental Health", "Self-Care", "Healing", "Growth", "Community"];
const types = ["All Types", "Article", "Guide", "Workshop", "Template", "Event", "Program"];

const ResourcesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState("All Types");

  const filteredResources = resources.filter((resource) => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || resource.category === selectedCategory;
    const matchesType = selectedType === "All Types" || resource.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="bg-gradient-hero py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
                Resources
              </p>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                Tools for Your <span className="text-gradient">Wellness</span> Journey
              </h1>
              <p className="text-muted-foreground text-lg mb-8">
                Curated resources designed specifically for African women, combining professional 
                mental health guidance with culturally-relevant approaches to healing.
              </p>
              
              {/* Search */}
              <div className="relative max-w-md mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search resources..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-14 pl-12 pr-4 rounded-xl bg-card border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="py-8 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-center gap-4">
              <div className="flex flex-wrap justify-center gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedCategory === category
                        ? "bg-gradient-primary text-primary-foreground shadow-soft"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className="flex justify-center">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-medium border-0 outline-none cursor-pointer"
                >
                  {types.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Resources Grid */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((resource) => {
                const Icon = resource.icon;
                return (
                  <div
                    key={resource.id}
                    className="group p-6 rounded-2xl bg-card border border-border hover:shadow-elevated transition-all duration-300 cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6 text-primary-foreground" />
                      </div>
                      <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground">
                        {resource.type}
                      </span>
                    </div>
                    
                    <h3 className="font-display text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                      {resource.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                      {resource.description}
                    </p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <span className="text-xs text-muted-foreground">{resource.readTime}</span>
                      <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                        {resource.category}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredResources.length === 0 && (
              <div className="text-center py-16">
                <BookOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-display text-xl font-semibold mb-2">No resources found</h3>
                <p className="text-muted-foreground">Try adjusting your search or filters.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default ResourcesPage;
