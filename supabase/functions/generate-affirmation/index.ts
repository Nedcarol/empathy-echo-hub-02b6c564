import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AffirmationRequest {
  moodEntries: Array<{ mood_score: number; mood_label: string; notes: string | null }>;
  recentAffirmations?: string[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { moodEntries, recentAffirmations }: AffirmationRequest = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Analyze mood patterns
    const avgMood = moodEntries.length > 0 
      ? moodEntries.reduce((sum, m) => sum + m.mood_score, 0) / moodEntries.length 
      : 3;
    
    const moodLabels = moodEntries.map(m => m.mood_label).join(", ");
    const recentNotes = moodEntries
      .filter(m => m.notes)
      .map(m => m.notes)
      .slice(0, 3)
      .join("; ");

    const excludeList = recentAffirmations?.slice(0, 5).join("\n") || "";

    const systemPrompt = `You are a compassionate wellness coach creating personalized daily affirmations for African women. 
Create affirmations that are:
- Culturally sensitive and empowering
- Based on the user's recent mood patterns
- Uplifting but realistic
- Focused on self-love, strength, and resilience

Return ONLY the affirmation text, nothing else. Keep it to 1-2 sentences maximum.`;

    const userPrompt = `Based on these recent moods: ${moodLabels || 'neutral'}
Average mood score: ${avgMood.toFixed(1)}/5
Recent notes: ${recentNotes || 'None'}

${excludeList ? `Please create an affirmation DIFFERENT from these recent ones:\n${excludeList}` : ''}

Generate a personalized, uplifting affirmation for today.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exceeded. Please try again later." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const affirmation = data.choices?.[0]?.message?.content?.trim() || 
      "You are worthy of love, peace, and all the beautiful things life has to offer.";

    return new Response(JSON.stringify({ affirmation }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in generate-affirmation function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
