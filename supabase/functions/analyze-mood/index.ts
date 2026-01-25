import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AnalyzeRequest {
  journalEntries: Array<{ title: string; content: string; created_at: string }>;
  moodEntries: Array<{ mood_score: number; mood_label: string; notes: string | null; created_at: string }>;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { journalEntries, moodEntries }: AnalyzeRequest = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context from recent entries
    const moodContext = moodEntries.slice(0, 7).map(m => 
      `${m.mood_label} (${m.mood_score}/5)${m.notes ? `: ${m.notes}` : ''}`
    ).join('\n');

    const journalContext = journalEntries.slice(0, 3).map(j => 
      `"${j.title}": ${j.content.substring(0, 200)}...`
    ).join('\n\n');

    const systemPrompt = `You are a compassionate mental health AI assistant for Salama, a wellness platform for African women. 
Analyze the user's mood patterns and journal entries to provide:
1. A brief, empathetic summary of their emotional state (2-3 sentences)
2. One specific insight about patterns you notice
3. One personalized, actionable wellness recommendation

Keep your response warm, culturally sensitive, and encouraging. Focus on strengths and growth.
Format your response in clear sections with emojis. Keep it under 200 words total.`;

    const userPrompt = `Recent mood entries:
${moodContext || 'No mood entries yet.'}

Recent journal entries:
${journalContext || 'No journal entries yet.'}

Please provide a personalized wellness insight based on this data.`;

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
    const insight = data.choices?.[0]?.message?.content || "Unable to generate insight at this time.";

    return new Response(JSON.stringify({ insight }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error in analyze-mood function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
