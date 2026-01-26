import { useState, useEffect } from "react";
import { Sparkles, RefreshCw, Heart, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface MoodEntry {
  mood_score: number;
  mood_label: string;
  notes: string | null;
}

interface DailyAffirmationProps {
  moodEntries: MoodEntry[];
}

const DailyAffirmation = ({ moodEntries }: DailyAffirmationProps) => {
  const { user } = useAuth();
  const [affirmation, setAffirmation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchTodaysAffirmation();
  }, [user]);

  const fetchTodaysAffirmation = async () => {
    if (!user) return;

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data } = await supabase
        .from("user_affirmations")
        .select("*")
        .eq("user_id", user.id)
        .gte("generated_at", today.toISOString())
        .order("generated_at", { ascending: false })
        .limit(1)
        .single();

      if (data) {
        setAffirmation(data.affirmation);
        setIsFavorite(data.is_favorite);
      }
    } catch (error) {
      // No affirmation for today yet
    }
  };

  const generateAffirmation = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      // Get recent affirmations to avoid repetition
      const { data: recentAffirmations } = await supabase
        .from("user_affirmations")
        .select("affirmation")
        .eq("user_id", user.id)
        .order("generated_at", { ascending: false })
        .limit(5);

      const { data, error } = await supabase.functions.invoke("generate-affirmation", {
        body: { 
          moodEntries,
          recentAffirmations: recentAffirmations?.map(a => a.affirmation) || []
        },
      });

      if (error) throw error;

      const newAffirmation = data.affirmation;
      setAffirmation(newAffirmation);
      setIsFavorite(false);

      // Save to database
      await supabase.from("user_affirmations").insert({
        user_id: user.id,
        affirmation: newAffirmation,
      });

      toast.success("Your daily affirmation is ready! ✨");
    } catch (error: any) {
      console.error("Error generating affirmation:", error);
      toast.error("Failed to generate affirmation. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async () => {
    if (!user || !affirmation) return;

    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      await supabase
        .from("user_affirmations")
        .update({ is_favorite: !isFavorite })
        .eq("user_id", user.id)
        .eq("affirmation", affirmation);

      setIsFavorite(!isFavorite);
      toast.success(isFavorite ? "Removed from favorites" : "Added to favorites! 💕");
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  const shareAffirmation = async () => {
    if (!affirmation) return;

    try {
      await navigator.share({
        title: "Daily Affirmation from Salama",
        text: affirmation,
        url: window.location.origin,
      });
    } catch (error) {
      // Fallback to clipboard
      await navigator.clipboard.writeText(affirmation);
      toast.success("Affirmation copied to clipboard! 📋");
    }
  };

  return (
    <div className="bg-gradient-to-br from-accent/30 via-primary/10 to-secondary/20 rounded-2xl border border-primary/20 p-6 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-accent/10 rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold">Daily Affirmation</h3>
              <p className="text-sm text-muted-foreground">Your personalized message</p>
            </div>
          </div>

          {affirmation && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleFavorite}
                className={isFavorite ? "text-red-500" : "text-muted-foreground"}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={shareAffirmation}
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {affirmation ? (
          <div className="space-y-4">
            <blockquote className="text-xl md:text-2xl font-display italic text-foreground leading-relaxed">
              "{affirmation}"
            </blockquote>
            <Button
              variant="ghost"
              size="sm"
              onClick={generateAffirmation}
              disabled={isLoading}
              className="text-primary"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              New Affirmation
            </Button>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-muted-foreground mb-4">
              Start your day with a personalized affirmation based on your mood patterns
            </p>
            <Button variant="hero" onClick={generateAffirmation} disabled={isLoading}>
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" /> Get Today's Affirmation
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyAffirmation;
