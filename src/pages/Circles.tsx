import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Users, MessageCircle, Calendar, Lock, Globe, Heart, Search, Plus, Check } from "lucide-react";

const allCircles = [
  {
    id: 1,
    name: "Healing Together",
    members: 234,
    description: "A space for sharing and processing difficult experiences with understanding peers.",
    nextMeeting: "Tomorrow, 7 PM",
    type: "open",
    category: "Support",
    joined: false,
  },
  {
    id: 2,
    name: "Career & Purpose",
    members: 189,
    description: "Navigate professional challenges while maintaining your mental wellness.",
    nextMeeting: "Thursday, 6 PM",
    type: "open",
    category: "Growth",
    joined: true,
  },
  {
    id: 3,
    name: "Motherhood Circle",
    members: 312,
    description: "Support for mothers at all stages, from expectant to experienced.",
    nextMeeting: "Saturday, 10 AM",
    type: "open",
    category: "Life Stage",
    joined: false,
  },
  {
    id: 4,
    name: "Young Professionals",
    members: 156,
    description: "For women in their 20s and 30s navigating early career and life decisions.",
    nextMeeting: "Wednesday, 8 PM",
    type: "open",
    category: "Growth",
    joined: false,
  },
  {
    id: 5,
    name: "Grief & Loss",
    members: 98,
    description: "A gentle space for processing loss and finding healing together.",
    nextMeeting: "Friday, 6 PM",
    type: "private",
    category: "Support",
    joined: false,
  },
  {
    id: 6,
    name: "Creative Expression",
    members: 145,
    description: "Use art, writing, and creativity as tools for emotional wellness.",
    nextMeeting: "Sunday, 3 PM",
    type: "open",
    category: "Wellness",
    joined: true,
  },
  {
    id: 7,
    name: "Relationship Wellness",
    members: 203,
    description: "Healthy relationships start with healthy conversations. Join us.",
    nextMeeting: "Tuesday, 7 PM",
    type: "open",
    category: "Support",
    joined: false,
  },
  {
    id: 8,
    name: "Anxiety Warriors",
    members: 267,
    description: "Learn coping strategies and share experiences managing anxiety.",
    nextMeeting: "Monday, 8 PM",
    type: "open",
    category: "Support",
    joined: false,
  },
];

const categories = ["All", "Support", "Growth", "Wellness", "Life Stage"];

const CirclesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [circles, setCircles] = useState(allCircles);

  const filteredCircles = circles.filter((circle) => {
    const matchesSearch = circle.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      circle.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || circle.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleJoin = (id: number) => {
    setCircles(circles.map(circle => 
      circle.id === id ? { ...circle, joined: !circle.joined } : circle
    ));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="bg-gradient-hero py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-primary font-medium mb-4 tracking-wide uppercase text-sm">
                Circles & Communities
              </p>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
                Find Your <span className="text-gradient">Circle</span>
              </h1>
              <p className="text-muted-foreground text-lg mb-8">
                Join supportive communities where African women come together to share, 
                heal, and grow. Every circle is a safe space moderated by trained facilitators.
              </p>
              
              {/* Search */}
              <div className="relative max-w-md mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search circles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-14 pl-12 pr-4 rounded-xl bg-card border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-8 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap justify-center gap-3">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === category
                      ? "bg-gradient-primary text-primary-foreground shadow-soft"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Circles Grid */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCircles.map((circle) => (
                <div
                  key={circle.id}
                  className="group p-6 rounded-2xl bg-card border border-border hover:shadow-elevated transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-14 h-14 rounded-xl bg-gradient-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Users className="w-7 h-7 text-primary-foreground" />
                    </div>
                    <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${
                      circle.type === "private" 
                        ? "bg-muted text-muted-foreground" 
                        : "bg-primary/10 text-primary"
                    }`}>
                      {circle.type === "private" ? <Lock className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
                      {circle.type === "private" ? "Private" : "Open"}
                    </span>
                  </div>
                  
                  <h3 className="font-display text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                    {circle.name}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                    {circle.description}
                  </p>
                  
                  <div className="flex items-center gap-4 mb-5 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4 text-primary" />
                      {circle.members} members
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-primary" />
                      {circle.nextMeeting}
                    </span>
                  </div>
                  
                  <Button 
                    variant={circle.joined ? "secondary" : "hero"} 
                    className="w-full"
                    onClick={() => toggleJoin(circle.id)}
                  >
                    {circle.joined ? (
                      <>
                        <Check className="w-4 h-4" /> Joined
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" /> Join Circle
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>

            {filteredCircles.length === 0 && (
              <div className="text-center py-16">
                <Heart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-display text-xl font-semibold mb-2">No circles found</h3>
                <p className="text-muted-foreground">Try adjusting your search or category filters.</p>
              </div>
            )}
          </div>
        </section>

        {/* Create Circle CTA */}
        <section className="py-12 md:py-16 bg-card">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="font-display text-2xl md:text-3xl font-bold mb-4">
                Don't see what you're looking for?
              </h2>
              <p className="text-muted-foreground mb-6">
                Start your own circle and bring together women who share your experiences 
                and interests. We'll help you every step of the way.
              </p>
              <Button variant="hero" size="lg">
                <Plus className="w-5 h-5" /> Create a New Circle
              </Button>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default CirclesPage;
