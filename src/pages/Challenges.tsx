import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trophy, Target, Users, Calendar, Star, Flame, Crown, CheckCircle2 } from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  duration_days: number;
  challenge_type: string;
  points_per_day: number;
  badge_reward: string | null;
}

interface UserChallenge {
  id: string;
  challenge_id: string;
  completed_days: number;
  total_points: number;
  is_completed: boolean;
  last_check_in: string | null;
  joined_at: string;
}

interface LeaderboardEntry {
  user_id: string;
  display_name: string;
  total_points: number;
  challenges_completed: number;
}

const challengeIcons: Record<string, any> = {
  gratitude: Star,
  meditation: Target,
  journaling: Calendar,
  mood: Flame,
  exercise: Trophy,
};

const Challenges = () => {
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<UserChallenge[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
      return;
    }
    if (user) {
      fetchData();
    }
  }, [user, authLoading, navigate]);

  const fetchData = async () => {
    try {
      // Fetch all challenges
      const { data: challengesData, error: challengesError } = await supabase
        .from("wellness_challenges")
        .select("*")
        .eq("is_active", true);

      if (challengesError) throw challengesError;
      setChallenges(challengesData || []);

      // Fetch user's challenges
      const { data: userChallengesData, error: userChallengesError } = await supabase
        .from("user_challenges")
        .select("*")
        .eq("user_id", user!.id);

      if (userChallengesError) throw userChallengesError;
      setUserChallenges(userChallengesData || []);

      // Fetch leaderboard (top users by points)
      const { data: leaderboardData, error: leaderboardError } = await supabase
        .from("user_challenges")
        .select("user_id, total_points, is_completed")
        .order("total_points", { ascending: false });

      if (leaderboardError) throw leaderboardError;

      // Aggregate leaderboard data
      const aggregated = (leaderboardData || []).reduce((acc: Record<string, LeaderboardEntry>, curr) => {
        if (!acc[curr.user_id]) {
          acc[curr.user_id] = {
            user_id: curr.user_id,
            display_name: "Wellness Warrior",
            total_points: 0,
            challenges_completed: 0,
          };
        }
        acc[curr.user_id].total_points += curr.total_points;
        if (curr.is_completed) acc[curr.user_id].challenges_completed += 1;
        return acc;
      }, {});

      // Fetch display names
      const userIds = Object.keys(aggregated);
      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("user_id, display_name")
          .in("user_id", userIds);

        profiles?.forEach(p => {
          if (aggregated[p.user_id]) {
            aggregated[p.user_id].display_name = p.display_name || "Wellness Warrior";
          }
        });
      }

      setLeaderboard(Object.values(aggregated).sort((a, b) => b.total_points - a.total_points).slice(0, 10));
    } catch (error) {
      console.error("Error fetching challenges:", error);
      toast.error("Failed to load challenges");
    } finally {
      setIsLoading(false);
    }
  };

  const joinChallenge = async (challengeId: string) => {
    try {
      const { error } = await supabase.from("user_challenges").insert({
        user_id: user!.id,
        challenge_id: challengeId,
      });

      if (error) throw error;
      toast.success("You've joined the challenge! 🎉");
      fetchData();
    } catch (error: any) {
      console.error("Error joining challenge:", error);
      toast.error(error.message || "Failed to join challenge");
    }
  };

  const checkIn = async (userChallengeId: string, challenge: Challenge) => {
    const userChallenge = userChallenges.find(uc => uc.id === userChallengeId);
    if (!userChallenge) return;

    const today = new Date().toISOString().split("T")[0];
    if (userChallenge.last_check_in === today) {
      toast.info("You've already checked in today! Come back tomorrow.");
      return;
    }

    const newCompletedDays = userChallenge.completed_days + 1;
    const newPoints = userChallenge.total_points + challenge.points_per_day;
    const isCompleted = newCompletedDays >= challenge.duration_days;

    try {
      const { error } = await supabase
        .from("user_challenges")
        .update({
          completed_days: newCompletedDays,
          total_points: newPoints,
          is_completed: isCompleted,
          last_check_in: today,
        })
        .eq("id", userChallengeId);

      if (error) throw error;

      if (isCompleted && challenge.badge_reward) {
        // Award badge
        await supabase.from("user_badges").insert({
          user_id: user!.id,
          badge_name: challenge.badge_reward,
          badge_type: "challenge",
        });
        toast.success(`🏆 Congratulations! You've earned the "${challenge.badge_reward}" badge!`);
      } else {
        toast.success(`+${challenge.points_per_day} points! Keep going! 💪`);
      }

      fetchData();
    } catch (error) {
      console.error("Error checking in:", error);
      toast.error("Failed to check in");
    }
  };

  const getUserChallenge = (challengeId: string) => {
    return userChallenges.find(uc => uc.challenge_id === challengeId);
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-primary">Loading challenges...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-4">
              <Trophy className="w-4 h-4" />
              <span className="text-sm font-medium">Wellness Challenges</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Challenge Yourself, <span className="text-primary">Grow Together</span>
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Join weekly wellness challenges, track your progress, and compete with the community for badges and rewards.
            </p>
          </div>

          <Tabs defaultValue="challenges" className="space-y-8">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
              <TabsTrigger value="challenges">Challenges</TabsTrigger>
              <TabsTrigger value="my-progress">My Progress</TabsTrigger>
              <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            </TabsList>

            {/* All Challenges Tab */}
            <TabsContent value="challenges" className="space-y-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {challenges.map((challenge) => {
                  const userChallenge = getUserChallenge(challenge.id);
                  const Icon = challengeIcons[challenge.challenge_type] || Target;
                  const progress = userChallenge
                    ? (userChallenge.completed_days / challenge.duration_days) * 100
                    : 0;

                  return (
                    <Card key={challenge.id} className="p-6 hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        {challenge.badge_reward && (
                          <Badge variant="secondary" className="text-xs">
                            🏅 {challenge.badge_reward}
                          </Badge>
                        )}
                      </div>

                      <h3 className="font-display text-xl font-semibold mb-2">{challenge.title}</h3>
                      <p className="text-muted-foreground text-sm mb-4">{challenge.description}</p>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {challenge.duration_days} days
                        </span>
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4" />
                          {challenge.points_per_day} pts/day
                        </span>
                      </div>

                      {userChallenge ? (
                        <div className="space-y-3">
                          <Progress value={progress} className="h-2" />
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">
                              {userChallenge.completed_days}/{challenge.duration_days} days
                            </span>
                            <span className="font-medium text-primary">
                              {userChallenge.total_points} pts
                            </span>
                          </div>
                          {userChallenge.is_completed ? (
                            <Button variant="secondary" disabled className="w-full">
                              <CheckCircle2 className="w-4 h-4 mr-2" /> Completed!
                            </Button>
                          ) : (
                            <Button
                              variant="hero"
                              className="w-full"
                              onClick={() => checkIn(userChallenge.id, challenge)}
                            >
                              <Flame className="w-4 h-4 mr-2" /> Daily Check-in
                            </Button>
                          )}
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => joinChallenge(challenge.id)}
                        >
                          <Target className="w-4 h-4 mr-2" /> Join Challenge
                        </Button>
                      )}
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            {/* My Progress Tab */}
            <TabsContent value="my-progress" className="space-y-6">
              {userChallenges.length === 0 ? (
                <Card className="p-12 text-center">
                  <Target className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
                  <h3 className="font-display text-xl font-semibold mb-2">No Active Challenges</h3>
                  <p className="text-muted-foreground mb-4">
                    Join a challenge to start your wellness journey!
                  </p>
                  <Button variant="hero" onClick={() => document.querySelector('[value="challenges"]')?.dispatchEvent(new Event('click'))}>
                    Browse Challenges
                  </Button>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {userChallenges.map((uc) => {
                    const challenge = challenges.find(c => c.id === uc.challenge_id);
                    if (!challenge) return null;
                    const Icon = challengeIcons[challenge.challenge_type] || Target;
                    const progress = (uc.completed_days / challenge.duration_days) * 100;

                    return (
                      <Card key={uc.id} className={`p-6 ${uc.is_completed ? 'bg-primary/5 border-primary/20' : ''}`}>
                        <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                            <Icon className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-display font-semibold">{challenge.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              Started {new Date(uc.joined_at).toLocaleDateString()}
                            </p>
                          </div>
                          {uc.is_completed && (
                            <Badge className="ml-auto bg-primary text-primary-foreground">
                              ✓ Complete
                            </Badge>
                          )}
                        </div>

                        <Progress value={progress} className="h-3 mb-3" />

                        <div className="flex items-center justify-between text-sm">
                          <span>{uc.completed_days} of {challenge.duration_days} days</span>
                          <span className="font-semibold text-primary">{uc.total_points} points</span>
                        </div>

                        {!uc.is_completed && (
                          <Button
                            variant="hero"
                            className="w-full mt-4"
                            onClick={() => checkIn(uc.id, challenge)}
                          >
                            <Flame className="w-4 h-4 mr-2" /> Check In Today
                          </Button>
                        )}
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard">
              <Card className="p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Crown className="w-6 h-6 text-yellow-500" />
                  <h2 className="font-display text-2xl font-semibold">Community Leaderboard</h2>
                </div>

                {leaderboard.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
                    <p className="text-muted-foreground">No participants yet. Be the first!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {leaderboard.map((entry, index) => (
                      <div
                        key={entry.user_id}
                        className={`flex items-center gap-4 p-4 rounded-xl ${
                          index === 0 ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800' :
                          index === 1 ? 'bg-gray-50 dark:bg-gray-800/50' :
                          index === 2 ? 'bg-orange-50 dark:bg-orange-900/20' : 'bg-muted/30'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-orange-400 text-white' : 'bg-muted text-muted-foreground'
                        }`}>
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">
                            {entry.display_name}
                            {entry.user_id === user?.id && (
                              <span className="text-primary ml-2">(You)</span>
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {entry.challenges_completed} challenges completed
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-xl font-bold text-primary">
                            {entry.total_points}
                          </p>
                          <p className="text-xs text-muted-foreground">points</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Challenges;
