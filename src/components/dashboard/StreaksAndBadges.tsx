import { useState, useEffect } from "react";
import { Flame, Trophy, Star, Award, Target, Zap, Heart, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format, differenceInDays, parseISO, startOfDay } from "date-fns";

interface StreakData {
  current_streak: number;
  longest_streak: number;
  total_check_ins: number;
  last_activity_date: string | null;
}

interface Badge {
  badge_type: string;
  badge_name: string;
  earned_at: string;
}

const BADGE_DEFINITIONS = [
  { type: "first_mood", name: "First Steps", icon: Star, description: "Logged your first mood" },
  { type: "streak_3", name: "Rising Star", icon: Flame, description: "3 day streak" },
  { type: "streak_7", name: "Consistency Queen", icon: Zap, description: "7 day streak" },
  { type: "streak_30", name: "Wellness Warrior", icon: Trophy, description: "30 day streak" },
  { type: "journal_5", name: "Reflective Soul", icon: Heart, description: "5 journal entries" },
  { type: "journal_20", name: "Master Journaler", icon: Award, description: "20 journal entries" },
  { type: "check_ins_50", name: "Dedicated", icon: Target, description: "50 total check-ins" },
  { type: "check_ins_100", name: "Centurion", icon: Calendar, description: "100 total check-ins" },
];

interface StreaksAndBadgesProps {
  moodCount: number;
  journalCount: number;
  onStreakUpdate?: () => void;
}

const StreaksAndBadges = ({ moodCount, journalCount, onStreakUpdate }: StreaksAndBadgesProps) => {
  const { user } = useAuth();
  const [streakData, setStreakData] = useState<StreakData | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);

  useEffect(() => {
    if (user) {
      fetchStreakData();
      fetchBadges();
    }
  }, [user]);

  useEffect(() => {
    if (user && streakData) {
      checkAndAwardBadges();
    }
  }, [moodCount, journalCount, streakData]);

  const fetchStreakData = async () => {
    const { data, error } = await supabase
      .from("user_streaks")
      .select("*")
      .eq("user_id", user!.id)
      .maybeSingle();

    if (data) {
      setStreakData(data);
      // Check if we need to update streak
      updateStreakIfNeeded(data);
    } else if (!error) {
      // Create initial streak record
      const { data: newData } = await supabase
        .from("user_streaks")
        .insert({ user_id: user!.id })
        .select()
        .single();
      if (newData) setStreakData(newData);
    }
  };

  const updateStreakIfNeeded = async (data: StreakData) => {
    const today = startOfDay(new Date());
    const lastActivity = data.last_activity_date 
      ? startOfDay(parseISO(data.last_activity_date))
      : null;

    if (!lastActivity) return;

    const daysSinceActivity = differenceInDays(today, lastActivity);

    // If more than 1 day has passed, reset streak
    if (daysSinceActivity > 1) {
      const { data: updated } = await supabase
        .from("user_streaks")
        .update({ current_streak: 0 })
        .eq("user_id", user!.id)
        .select()
        .single();
      if (updated) setStreakData(updated);
    }
  };

  const fetchBadges = async () => {
    const { data } = await supabase
      .from("user_badges")
      .select("*")
      .eq("user_id", user!.id);
    if (data) setBadges(data);
  };

  const checkAndAwardBadges = async () => {
    const earnedTypes = badges.map((b) => b.badge_type);
    const badgesToAward: { type: string; name: string }[] = [];

    // Check mood-based badges
    if (moodCount >= 1 && !earnedTypes.includes("first_mood")) {
      badgesToAward.push({ type: "first_mood", name: "First Steps" });
    }

    // Check streak badges
    if (streakData) {
      if (streakData.current_streak >= 3 && !earnedTypes.includes("streak_3")) {
        badgesToAward.push({ type: "streak_3", name: "Rising Star" });
      }
      if (streakData.current_streak >= 7 && !earnedTypes.includes("streak_7")) {
        badgesToAward.push({ type: "streak_7", name: "Consistency Queen" });
      }
      if (streakData.current_streak >= 30 && !earnedTypes.includes("streak_30")) {
        badgesToAward.push({ type: "streak_30", name: "Wellness Warrior" });
      }
      if (streakData.total_check_ins >= 50 && !earnedTypes.includes("check_ins_50")) {
        badgesToAward.push({ type: "check_ins_50", name: "Dedicated" });
      }
      if (streakData.total_check_ins >= 100 && !earnedTypes.includes("check_ins_100")) {
        badgesToAward.push({ type: "check_ins_100", name: "Centurion" });
      }
    }

    // Check journal badges
    if (journalCount >= 5 && !earnedTypes.includes("journal_5")) {
      badgesToAward.push({ type: "journal_5", name: "Reflective Soul" });
    }
    if (journalCount >= 20 && !earnedTypes.includes("journal_20")) {
      badgesToAward.push({ type: "journal_20", name: "Master Journaler" });
    }

    // Award badges
    for (const badge of badgesToAward) {
      const { error } = await supabase
        .from("user_badges")
        .insert({ user_id: user!.id, badge_type: badge.type, badge_name: badge.name });
      
      if (!error) {
        toast.success(`🎉 Badge Earned: ${badge.name}!`);
        fetchBadges();
      }
    }
  };

  // Function to be called when user logs mood
  const recordActivity = async () => {
    if (!user || !streakData) return;

    const today = format(new Date(), "yyyy-MM-dd");
    const lastActivity = streakData.last_activity_date;

    let newStreak = streakData.current_streak;
    
    if (lastActivity === today) {
      // Already logged today
      return;
    } else if (lastActivity) {
      const daysSince = differenceInDays(new Date(), parseISO(lastActivity));
      if (daysSince === 1) {
        newStreak += 1;
      } else if (daysSince > 1) {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const { data: updated } = await supabase
      .from("user_streaks")
      .update({
        current_streak: newStreak,
        longest_streak: Math.max(newStreak, streakData.longest_streak),
        total_check_ins: streakData.total_check_ins + 1,
        last_activity_date: today,
      })
      .eq("user_id", user.id)
      .select()
      .single();

    if (updated) {
      setStreakData(updated);
      if (onStreakUpdate) onStreakUpdate();
    }
  };

  // Expose recordActivity via window for Dashboard to call
  useEffect(() => {
    (window as any).recordActivity = recordActivity;
    return () => {
      delete (window as any).recordActivity;
    };
  }, [streakData, user]);

  return (
    <div className="space-y-6">
      {/* Streak Card */}
      <div className="bg-gradient-to-r from-orange-500/10 via-red-500/10 to-pink-500/10 rounded-2xl border border-orange-500/20 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
              <Flame className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Streak</p>
              <p className="text-4xl font-bold text-foreground">
                {streakData?.current_streak || 0} <span className="text-lg font-normal">days</span>
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Best Streak</p>
            <p className="text-2xl font-semibold text-orange-500">
              {streakData?.longest_streak || 0} days
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {streakData?.total_check_ins || 0} total check-ins
            </p>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="bg-card rounded-2xl border border-border p-6">
        <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" /> Your Badges
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {BADGE_DEFINITIONS.map((badgeDef) => {
            const earned = badges.find((b) => b.badge_type === badgeDef.type);
            const Icon = badgeDef.icon;
            return (
              <div
                key={badgeDef.type}
                className={`flex flex-col items-center p-3 rounded-xl transition-all ${
                  earned
                    ? "bg-gradient-primary text-primary-foreground"
                    : "bg-muted/50 text-muted-foreground/50"
                }`}
                title={badgeDef.description}
              >
                <Icon className={`w-6 h-6 mb-1 ${earned ? "" : "opacity-40"}`} />
                <span className="text-[10px] text-center font-medium">{badgeDef.name}</span>
              </div>
            );
          })}
        </div>
        {badges.length === 0 && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            Start logging moods to earn badges!
          </p>
        )}
      </div>
    </div>
  );
};

export default StreaksAndBadges;
