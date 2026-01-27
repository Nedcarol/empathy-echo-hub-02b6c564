import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { user_id, email } = await req.json();

    if (!user_id || !email) {
      throw new Error("Missing user_id or email");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Calculate date range for the past week
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - 7);
    const weekEnd = now;

    // Fetch mood entries for the week
    const { data: moodEntries } = await supabase
      .from("mood_entries")
      .select("*")
      .eq("user_id", user_id)
      .gte("created_at", weekStart.toISOString())
      .lte("created_at", weekEnd.toISOString())
      .order("created_at", { ascending: true });

    // Fetch journal entries for the week
    const { data: journalEntries } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("user_id", user_id)
      .gte("created_at", weekStart.toISOString())
      .lte("created_at", weekEnd.toISOString())
      .order("created_at", { ascending: false });

    // Fetch user challenges progress
    const { data: challenges } = await supabase
      .from("user_challenges")
      .select(`
        *,
        wellness_challenges (title, duration_days)
      `)
      .eq("user_id", user_id);

    // Fetch user streaks
    const { data: streaks } = await supabase
      .from("user_streaks")
      .select("*")
      .eq("user_id", user_id)
      .maybeSingle();

    // Fetch wellness goals progress
    const { data: goals } = await supabase
      .from("wellness_goals")
      .select("*")
      .eq("user_id", user_id)
      .eq("is_completed", false);

    // Calculate mood trends
    const moodScores = moodEntries?.map((m) => m.mood_score) || [];
    const avgMood = moodScores.length > 0
      ? (moodScores.reduce((a, b) => a + b, 0) / moodScores.length).toFixed(1)
      : "N/A";
    
    const moodTrend = moodScores.length >= 2
      ? moodScores[moodScores.length - 1] > moodScores[0]
        ? "improving"
        : moodScores[moodScores.length - 1] < moodScores[0]
        ? "declining"
        : "stable"
      : "insufficient data";

    // Generate AI recommendations
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    let recommendations = [];

    if (LOVABLE_API_KEY) {
      const context = `
        User's weekly data:
        - Average mood score: ${avgMood}/5
        - Mood trend: ${moodTrend}
        - Journal entries: ${journalEntries?.length || 0}
        - Current streak: ${streaks?.current_streak || 0} days
        - Active goals: ${goals?.length || 0}
        - Active challenges: ${challenges?.length || 0}
      `;

      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: "You are a caring wellness coach. Based on the user's weekly data, provide 3 brief, personalized recommendations for improving their mental wellness. Keep each recommendation to 1-2 sentences. Be warm and encouraging.",
            },
            {
              role: "user",
              content: context,
            },
          ],
        }),
      });

      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        const content = aiData.choices?.[0]?.message?.content || "";
        recommendations = content.split("\n").filter((r: string) => r.trim()).slice(0, 3);
      }
    }

    // Build report data
    const reportData = {
      week_start: weekStart.toISOString().split("T")[0],
      week_end: weekEnd.toISOString().split("T")[0],
      mood: {
        average: avgMood,
        trend: moodTrend,
        entries_count: moodEntries?.length || 0,
      },
      journal: {
        entries_count: journalEntries?.length || 0,
        highlights: journalEntries?.slice(0, 3).map((j) => j.title) || [],
      },
      streaks: {
        current: streaks?.current_streak || 0,
        longest: streaks?.longest_streak || 0,
        total_check_ins: streaks?.total_check_ins || 0,
      },
      challenges: {
        active: challenges?.length || 0,
        progress: challenges?.map((c) => ({
          title: c.wellness_challenges?.title,
          completed_days: c.completed_days,
          total_days: c.wellness_challenges?.duration_days,
        })) || [],
      },
      goals: {
        active: goals?.length || 0,
        list: goals?.map((g) => ({
          title: g.title,
          progress: Math.round((g.current_value / g.target_value) * 100),
        })) || [],
      },
      recommendations,
    };

    // Save report to database
    await supabase.from("weekly_reports").insert({
      user_id,
      report_data: reportData,
      week_start: weekStart.toISOString().split("T")[0],
      week_end: weekEnd.toISOString().split("T")[0],
    });

    // Generate email HTML
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; padding: 20px 0; background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%); color: white; border-radius: 12px; margin-bottom: 24px; }
          .section { background: #f9fafb; padding: 20px; border-radius: 12px; margin-bottom: 16px; }
          .section-title { font-size: 18px; font-weight: 600; margin-bottom: 12px; color: #8B5CF6; }
          .stat { display: inline-block; text-align: center; padding: 12px 20px; background: white; border-radius: 8px; margin: 4px; }
          .stat-value { font-size: 24px; font-weight: bold; color: #8B5CF6; }
          .stat-label { font-size: 12px; color: #666; }
          .recommendation { background: white; padding: 12px 16px; border-radius: 8px; margin: 8px 0; border-left: 4px solid #8B5CF6; }
          .footer { text-align: center; color: #666; font-size: 14px; margin-top: 24px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 style="margin: 0;">✨ Your Weekly Wellness Report</h1>
          <p style="margin: 8px 0 0 0; opacity: 0.9;">${reportData.week_start} - ${reportData.week_end}</p>
        </div>
        
        <div class="section">
          <div class="section-title">😊 Mood Overview</div>
          <div style="text-align: center;">
            <div class="stat">
              <div class="stat-value">${reportData.mood.average}</div>
              <div class="stat-label">Average Mood</div>
            </div>
            <div class="stat">
              <div class="stat-value">${reportData.mood.entries_count}</div>
              <div class="stat-label">Check-ins</div>
            </div>
            <div class="stat">
              <div class="stat-value" style="font-size: 16px; text-transform: capitalize;">${reportData.mood.trend}</div>
              <div class="stat-label">Trend</div>
            </div>
          </div>
        </div>
        
        <div class="section">
          <div class="section-title">🔥 Streaks & Activity</div>
          <div style="text-align: center;">
            <div class="stat">
              <div class="stat-value">${reportData.streaks.current}</div>
              <div class="stat-label">Current Streak</div>
            </div>
            <div class="stat">
              <div class="stat-value">${reportData.streaks.longest}</div>
              <div class="stat-label">Longest Streak</div>
            </div>
            <div class="stat">
              <div class="stat-value">${reportData.journal.entries_count}</div>
              <div class="stat-label">Journal Entries</div>
            </div>
          </div>
        </div>
        
        ${reportData.goals.active > 0 ? `
        <div class="section">
          <div class="section-title">🎯 Goal Progress</div>
          ${reportData.goals.list.map((g: any) => `
            <div style="background: white; padding: 12px; border-radius: 8px; margin: 8px 0;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span>${g.title}</span>
                <span style="font-weight: bold; color: #8B5CF6;">${g.progress}%</span>
              </div>
              <div style="background: #e5e7eb; height: 8px; border-radius: 4px; margin-top: 8px;">
                <div style="background: linear-gradient(90deg, #8B5CF6, #EC4899); height: 100%; border-radius: 4px; width: ${g.progress}%;"></div>
              </div>
            </div>
          `).join("")}
        </div>
        ` : ""}
        
        ${reportData.recommendations.length > 0 ? `
        <div class="section">
          <div class="section-title">💡 Personalized Recommendations</div>
          ${reportData.recommendations.map((r: string) => `
            <div class="recommendation">${r}</div>
          `).join("")}
        </div>
        ` : ""}
        
        <div class="footer">
          <p>Keep up the amazing work! 💜</p>
          <p style="font-size: 12px;">You're receiving this because you enabled weekly wellness reports on Salama.</p>
        </div>
      </body>
      </html>
    `;

    // Send email using Resend
    const emailResponse = await resend.emails.send({
      from: "Salama Wellness <noreply@salama.care>",
      to: [email],
      subject: `✨ Your Weekly Wellness Report - ${reportData.week_start}`,
      html: emailHtml,
    });

    console.log("Weekly report email sent:", emailResponse);

    return new Response(
      JSON.stringify({ success: true, report: reportData }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error generating weekly report:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
