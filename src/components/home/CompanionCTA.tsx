import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const CompanionCTA = () => {
  return (
    <section className="py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="bg-primary rounded-2xl p-10 md:p-14 text-center">
          <h2 className="font-display text-2xl md:text-3xl lg:text-4xl font-bold text-primary-foreground mb-4">
            Can't Find What You're Looking For?
          </h2>
          <p className="text-primary-foreground/80 text-lg max-w-2xl mx-auto mb-8">
            Our AI companion is available 24/7 to help guide you to the right resources or simply provide a listening ear when you need it most.
          </p>
          <Button 
            variant="secondary" 
            size="lg" 
            asChild
            className="bg-white text-primary hover:bg-white/90"
          >
            <Link to="/companion">
              Start a Conversation <ExternalLink className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CompanionCTA;
