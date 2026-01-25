import { useState } from "react";
import { Sparkles, RefreshCw, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

interface MoodEntry {
  mood_score: number;
  mood_label: string;
  notes: string | null;
  created_at: string;
}

interface JournalEntry {
  title: string;
  content: string;
  created_at: string;
}

interface AIInsightsProps {
  moodEntries: MoodEntry[];
  journalEntries: JournalEntry[];
}

const AIInsights = ({ moodEntries, journalEntries }: AIInsightsProps) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const generateInsight = async () => {
    if (moodEntries.length === 0 && journalEntries.length === 0) {
      toast.info("Log some moods or write journal entries first!");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-mood", {
        body: { journalEntries, moodEntries },
      });

      if (error) throw error;
      setInsight(data.insight);
    } catch (error: any) {
      console.error("Error generating insight:", error);
      toast.error("Failed to generate insight. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-primary/10 via-accent/5 to-secondary/10 rounded-2xl border border-primary/20 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
            <Brain className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold">AI Wellness Insights</h3>
            <p className="text-sm text-muted-foreground">Personalized analysis of your journey</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={generateInsight}
          disabled={isLoading}
          className="shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {insight ? (
        <div className="prose prose-sm max-w-none text-foreground">
          <ReactMarkdown>{insight}</ReactMarkdown>
        </div>
      ) : (
        <div className="text-center py-6">
          <Sparkles className="w-12 h-12 text-primary/40 mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">
            Get personalized insights based on your mood and journal patterns
          </p>
          <Button variant="hero" onClick={generateInsight} disabled={isLoading}>
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" /> Generate Insights
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default AIInsights;
