import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Phone, Heart, ExternalLink } from "lucide-react";

const helplines = [
  { country: "Kenya", org: "Befrienders Kenya", phone: "0800 723 253", hours: "24/7" },
  { country: "South Africa", org: "SADAG", phone: "0800 567 567", hours: "24/7" },
  { country: "Nigeria", org: "SURPIN", phone: "+234 806 210 6493", hours: "24/7" },
  { country: "Ghana", org: "Ghana Mental Health", phone: "+233 302 662 431", hours: "Mon-Fri" },
];

const CrisisSection = () => {
  return (
    <section className="py-20 md:py-28 bg-gradient-to-b from-primary/5 to-background">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 text-accent mb-6">
              <Heart className="w-4 h-4" />
              <span className="text-sm font-medium">You Matter</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
              Dealing with Suicidal Thoughts
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              If you're having thoughts of ending your life, please know that you're not alone 
              and help is available. These feelings can pass, and there are people who want to 
              help you through this.
            </p>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 md:p-8 shadow-elevated">
            <div className="text-center mb-8">
              <h3 className="font-display text-xl font-semibold mb-2">Need to talk right now?</h3>
              <p className="text-muted-foreground">
                Trained counselors are available 24/7. Your call is free and confidential.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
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

            <div className="mt-8 text-center">
              <Button variant="heroOutline" size="lg" asChild>
                <a
                  href="https://www.befrienders.org/find-a-helpline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Find More Helplines <ExternalLink className="w-4 h-4 ml-2" />
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CrisisSection;
