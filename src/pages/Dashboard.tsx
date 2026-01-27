import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { 
  LayoutDashboard, 
  Heart, 
  BookOpen, 
  Users, 
  TrendingUp,
  Plus,
  Calendar,
  Smile,
  Meh,
  Frown,
  Angry,
  Laugh,
  Sparkles,
  Wind,
  Mic,
  Trophy,
  Settings
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import { format, subDays, startOfDay } from "date-fns";
import AIInsights from "@/components/dashboard/AIInsights";
import StreaksAndBadges from "@/components/dashboard/StreaksAndBadges";
import DailyAffirmation from "@/components/dashboard/DailyAffirmation";
import VoiceJournaling from "@/components/dashboard/VoiceJournaling";
import NotificationSettings from "@/components/dashboard/NotificationSettings";
import WeeklyReportSettings from "@/components/dashboard/WeeklyReportSettings";

interface MoodEntry {
  id: string;
  mood_score: number;
  mood_label: string;
  notes: string | null;
  created_at: string;
}

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

interface UserCircle {
  id: string;
  circle_name: string;
  joined_at: string;
}

const moodOptions = [
  { score: 1, label: "Struggling", icon: Angry, color: "text-red-500" },
  { score: 2, label: "Low", icon: Frown, color: "text-orange-500" },
  { score: 3, label: "Okay", icon: Meh, color: "text-yellow-500" },
  { score: 4, label: "Good", icon: Smile, color: "text-lime-500" },
  { score: 5, label: "Great", icon: Laugh, color: "text-green-500" },
];

const Dashboard = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"overview" | "mood" | "journal" | "circles" | "settings">("overview");
  const [moodEntries, setMoodEntries] = useState<MoodEntry[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [userCircles, setUserCircles] = useState<UserCircle[]>([]);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [moodNotes, setMoodNotes] = useState("");
  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showVoiceJournaling, setShowVoiceJournaling] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const [moodRes, journalRes, circlesRes] = await Promise.all([
      supabase
        .from("mood_entries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("journal_entries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("user_circles")
        .select("*")
        .order("joined_at", { ascending: false }),
    ]);

    if (moodRes.data) setMoodEntries(moodRes.data);
    if (journalRes.data) setJournalEntries(journalRes.data);
    if (circlesRes.data) setUserCircles(circlesRes.data);
  };

  const handleLogMood = async () => {
    if (!selectedMood || !user) return;
    setIsSubmitting(true);

    const moodLabel = moodOptions.find(m => m.score === selectedMood)?.label || "Okay";
    
    const { error } = await supabase.from("mood_entries").insert({
      user_id: user.id,
      mood_score: selectedMood,
      mood_label: moodLabel,
      notes: moodNotes || null,
    });

    if (error) {
      toast.error("Failed to log mood");
    } else {
      toast.success("Mood logged successfully!");
      setSelectedMood(null);
      setMoodNotes("");
      fetchData();
      // Update streak
      if ((window as any).recordActivity) {
        (window as any).recordActivity();
      }
    }
    setIsSubmitting(false);
  };

  const handleSaveJournal = async () => {
    if (!journalTitle.trim() || !journalContent.trim() || !user) return;
    setIsSubmitting(true);

    const { error } = await supabase.from("journal_entries").insert({
      user_id: user.id,
      title: journalTitle,
      content: journalContent,
    });

    if (error) {
      toast.error("Failed to save journal entry");
    } else {
      toast.success("Journal entry saved!");
      setJournalTitle("");
      setJournalContent("");
      fetchData();
    }
    setIsSubmitting(false);
  };

  const chartData = moodEntries
    .slice(0, 14)
    .reverse()
    .map((entry) => ({
      date: format(new Date(entry.created_at), "MMM d"),
      score: entry.mood_score,
      label: entry.mood_label,
    }));

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  const tabs = [
    { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
    { id: "mood" as const, label: "Mood", icon: Heart },
    { id: "journal" as const, label: "Journal", icon: BookOpen },
    { id: "circles" as const, label: "Circles", icon: Users },
    { id: "settings" as const, label: "Settings", icon: Settings },
  ];

  const handleVoiceTranscription = async (title: string, content: string) => {
    if (!user) return;
    setIsSubmitting(true);

    const { error } = await supabase.from("journal_entries").insert({
      user_id: user.id,
      title,
      content,
    });

    if (error) {
      toast.error("Failed to save voice journal entry");
    } else {
      toast.success("Voice journal entry saved! 🎤");
      setShowVoiceJournaling(false);
      fetchData();
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
              Welcome back 💜
            </h1>
            <p className="text-muted-foreground">
              Track your wellness journey and celebrate your progress
            </p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === id
                    ? "bg-gradient-primary text-primary-foreground shadow-soft"
                    : "bg-card border border-border text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-card rounded-2xl border border-border p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                      <Heart className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <span className="text-sm text-muted-foreground">Mood Logs</span>
                  </div>
                  <p className="text-2xl font-bold">{moodEntries.length}</p>
                </div>
                <div className="bg-card rounded-2xl border border-border p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <span className="text-sm text-muted-foreground">Journal Entries</span>
                  </div>
                  <p className="text-2xl font-bold">{journalEntries.length}</p>
                </div>
                <div className="bg-card rounded-2xl border border-border p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <span className="text-sm text-muted-foreground">Circles Joined</span>
                  </div>
                  <p className="text-2xl font-bold">{userCircles.length}</p>
                </div>
                <div className="bg-card rounded-2xl border border-border p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <span className="text-sm text-muted-foreground">Avg Mood</span>
                  </div>
                  <p className="text-2xl font-bold">
                    {moodEntries.length > 0
                      ? (moodEntries.reduce((sum, e) => sum + e.mood_score, 0) / moodEntries.length).toFixed(1)
                      : "—"}
                  </p>
                </div>
              </div>

              {/* Mood Chart */}
              {chartData.length > 0 && (
                <div className="bg-card rounded-2xl border border-border p-6">
                  <h3 className="font-display text-lg font-semibold mb-4">Mood Trend</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(310, 45%, 55%)" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(310, 45%, 55%)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(310, 20%, 88%)" />
                        <XAxis dataKey="date" stroke="hsl(280, 20%, 45%)" fontSize={12} />
                        <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="hsl(280, 20%, 45%)" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "hsl(330, 25%, 97%)", 
                            border: "1px solid hsl(310, 20%, 88%)",
                            borderRadius: "0.75rem"
                          }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="score" 
                          stroke="hsl(310, 45%, 55%)" 
                          strokeWidth={2}
                          fill="url(#moodGradient)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Daily Affirmation */}
              <DailyAffirmation moodEntries={moodEntries} />

              {/* AI Insights */}
              <AIInsights moodEntries={moodEntries} journalEntries={journalEntries} />

              {/* Streaks and Badges */}
              <StreaksAndBadges 
                moodCount={moodEntries.length} 
                journalCount={journalEntries.length}
                onStreakUpdate={fetchData}
              />

              {/* Quick Actions */}
              <div className="grid md:grid-cols-3 gap-4">
                <button
                  onClick={() => setActiveTab("mood")}
                  className="bg-card rounded-2xl border border-border p-6 text-left hover:shadow-elevated transition-all group"
                >
                  <Heart className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
                  <h3 className="font-display text-lg font-semibold mb-1">Log Your Mood</h3>
                  <p className="text-sm text-muted-foreground">How are you feeling right now?</p>
                </button>
                <button
                  onClick={() => setActiveTab("journal")}
                  className="bg-card rounded-2xl border border-border p-6 text-left hover:shadow-elevated transition-all group"
                >
                  <BookOpen className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
                  <h3 className="font-display text-lg font-semibold mb-1">Write in Journal</h3>
                  <p className="text-sm text-muted-foreground">Express your thoughts freely</p>
                </button>
                <button
                  onClick={() => navigate("/challenges")}
                  className="bg-card rounded-2xl border border-border p-6 text-left hover:shadow-elevated transition-all group"
                >
                  <Trophy className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
                  <h3 className="font-display text-lg font-semibold mb-1">Challenges</h3>
                  <p className="text-sm text-muted-foreground">Join weekly wellness challenges</p>
                </button>
                <button
                  onClick={() => navigate("/meditation")}
                  className="bg-card rounded-2xl border border-border p-6 text-left hover:shadow-elevated transition-all group"
                >
                  <Wind className="w-8 h-8 text-primary mb-3 group-hover:scale-110 transition-transform" />
                  <h3 className="font-display text-lg font-semibold mb-1">Meditate</h3>
                  <p className="text-sm text-muted-foreground">Guided breathing exercises</p>
                </button>
              </div>
            </div>
          )}

          {/* Mood Tab */}
          {activeTab === "mood" && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl border border-border p-6">
                <h3 className="font-display text-xl font-semibold mb-4">How are you feeling?</h3>
                
                <div className="flex justify-center gap-4 mb-6">
                  {moodOptions.map(({ score, label, icon: Icon, color }) => (
                    <button
                      key={score}
                      onClick={() => setSelectedMood(score)}
                      className={`flex flex-col items-center p-4 rounded-xl transition-all ${
                        selectedMood === score
                          ? "bg-gradient-primary text-primary-foreground scale-110"
                          : "bg-muted hover:bg-muted/80"
                      }`}
                    >
                      <Icon className={`w-8 h-8 mb-2 ${selectedMood === score ? "text-primary-foreground" : color}`} />
                      <span className="text-xs font-medium">{label}</span>
                    </button>
                  ))}
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Any notes? (optional)</label>
                  <textarea
                    value={moodNotes}
                    onChange={(e) => setMoodNotes(e.target.value)}
                    placeholder="What's on your mind..."
                    className="w-full h-24 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                  />
                </div>

                <Button 
                  variant="hero" 
                  onClick={handleLogMood} 
                  disabled={!selectedMood || isSubmitting}
                  className="w-full"
                >
                  <Plus className="w-5 h-5 mr-2" /> Log Mood
                </Button>
              </div>

              {/* Recent Moods */}
              <div className="bg-card rounded-2xl border border-border p-6">
                <h3 className="font-display text-lg font-semibold mb-4">Recent Mood Entries</h3>
                {moodEntries.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No mood entries yet. Start tracking above!</p>
                ) : (
                  <div className="space-y-3">
                    {moodEntries.slice(0, 7).map((entry) => {
                      const moodOption = moodOptions.find(m => m.score === entry.mood_score);
                      const Icon = moodOption?.icon || Meh;
                      return (
                        <div key={entry.id} className="flex items-center gap-4 p-3 rounded-xl bg-muted">
                          <Icon className={`w-6 h-6 ${moodOption?.color}`} />
                          <div className="flex-1">
                            <p className="font-medium">{entry.mood_label}</p>
                            {entry.notes && (
                              <p className="text-sm text-muted-foreground truncate">{entry.notes}</p>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(entry.created_at), "MMM d, h:mm a")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Journal Tab */}
          {activeTab === "journal" && (
            <div className="space-y-6">
              {showVoiceJournaling ? (
                <VoiceJournaling 
                  onTranscription={handleVoiceTranscription}
                  onCancel={() => setShowVoiceJournaling(false)}
                />
              ) : (
                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display text-xl font-semibold">New Journal Entry</h3>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setShowVoiceJournaling(true)}
                    >
                      <Mic className="w-4 h-4 mr-2" /> Voice Entry
                    </Button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Title</label>
                      <input
                        type="text"
                        value={journalTitle}
                        onChange={(e) => setJournalTitle(e.target.value)}
                        placeholder="Give your entry a title..."
                        className="w-full h-12 px-4 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">What's on your mind?</label>
                      <textarea
                        value={journalContent}
                        onChange={(e) => setJournalContent(e.target.value)}
                        placeholder="Write freely... this is your safe space."
                        className="w-full h-48 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                      />
                    </div>

                    <Button 
                      variant="hero" 
                      onClick={handleSaveJournal} 
                      disabled={!journalTitle.trim() || !journalContent.trim() || isSubmitting}
                      className="w-full"
                    >
                      <BookOpen className="w-5 h-5 mr-2" /> Save Entry
                    </Button>
                  </div>
                </div>
              )}

              {/* Past Entries */}
              <div className="bg-card rounded-2xl border border-border p-6">
                <h3 className="font-display text-lg font-semibold mb-4">Past Entries</h3>
                {journalEntries.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No journal entries yet. Start writing above!</p>
                ) : (
                  <div className="space-y-4">
                    {journalEntries.map((entry) => (
                      <div key={entry.id} className="p-4 rounded-xl bg-muted">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold">{entry.title}</h4>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(entry.created_at), "MMM d, yyyy")}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-3">{entry.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Circles Tab */}
          {activeTab === "circles" && (
            <div className="space-y-6">
              <div className="bg-card rounded-2xl border border-border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl font-semibold">Your Circles</h3>
                  <Button variant="heroOutline" size="sm" onClick={() => navigate("/circles")}>
                    <Plus className="w-4 h-4 mr-2" /> Join More
                  </Button>
                </div>

                {userCircles.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                    <h4 className="font-semibold mb-2">No circles joined yet</h4>
                    <p className="text-muted-foreground text-sm mb-4">
                      Join supportive communities to connect with others on similar journeys.
                    </p>
                    <Button variant="hero" onClick={() => navigate("/circles")}>
                      Browse Circles
                    </Button>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {userCircles.map((circle) => (
                      <div key={circle.id} className="p-4 rounded-xl bg-muted flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
                          <Users className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{circle.circle_name}</h4>
                          <p className="text-xs text-muted-foreground">
                            Joined {format(new Date(circle.joined_at), "MMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div className="space-y-6 max-w-2xl">
              <NotificationSettings />
              <WeeklyReportSettings />
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Dashboard;
