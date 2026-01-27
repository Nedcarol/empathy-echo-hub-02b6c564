import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Target, Plus, Trash2, TrendingUp, Moon, Dumbbell, Heart, Sparkles, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import confetti from "canvas-confetti";

interface Goal {
  id: string;
  title: string;
  description: string | null;
  goal_type: string;
  target_value: number;
  current_value: number;
  unit: string;
  frequency: string;
  is_completed: boolean;
  completed_at: string | null;
  created_at: string;
}

interface GoalProgress {
  id: string;
  goal_id: string;
  progress_value: number;
  notes: string | null;
  logged_at: string;
}

const goalTypes = [
  { value: "sleep", label: "Sleep", icon: Moon, color: "text-blue-500" },
  { value: "exercise", label: "Exercise", icon: Dumbbell, color: "text-green-500" },
  { value: "gratitude", label: "Gratitude", icon: Heart, color: "text-pink-500" },
  { value: "meditation", label: "Meditation", icon: Sparkles, color: "text-purple-500" },
  { value: "other", label: "Other", icon: Target, color: "text-primary" },
];

const frequencies = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const units = [
  { value: "times", label: "times" },
  { value: "minutes", label: "minutes" },
  { value: "hours", label: "hours" },
  { value: "days", label: "days" },
];

const Goals = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [progressValue, setProgressValue] = useState(1);
  const [progressNotes, setProgressNotes] = useState("");

  // New goal form state
  const [newGoal, setNewGoal] = useState({
    title: "",
    description: "",
    goal_type: "gratitude",
    target_value: 7,
    unit: "times",
    frequency: "weekly",
  });

  useEffect(() => {
    if (user) {
      fetchGoals();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchGoals = async () => {
    try {
      const { data, error } = await supabase
        .from("wellness_goals")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setGoals(data || []);
    } catch (error) {
      console.error("Error fetching goals:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoal = async () => {
    if (!user) return;

    try {
      const { error } = await supabase.from("wellness_goals").insert({
        user_id: user.id,
        title: newGoal.title,
        description: newGoal.description || null,
        goal_type: newGoal.goal_type,
        target_value: newGoal.target_value,
        unit: newGoal.unit,
        frequency: newGoal.frequency,
      });

      if (error) throw error;

      toast({
        title: "Goal created!",
        description: "Your wellness goal has been set. Let's achieve it together! 🎯",
      });

      setIsDialogOpen(false);
      setNewGoal({
        title: "",
        description: "",
        goal_type: "gratitude",
        target_value: 7,
        unit: "times",
        frequency: "weekly",
      });
      fetchGoals();
    } catch (error) {
      console.error("Error creating goal:", error);
      toast({
        title: "Error",
        description: "Failed to create goal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLogProgress = async () => {
    if (!user || !selectedGoal) return;

    try {
      const today = new Date().toISOString().split("T")[0];

      // Upsert progress for today
      const { error: progressError } = await supabase
        .from("goal_progress")
        .upsert(
          {
            goal_id: selectedGoal.id,
            user_id: user.id,
            progress_value: progressValue,
            notes: progressNotes || null,
            logged_at: today,
          },
          { onConflict: "goal_id,logged_at" }
        );

      if (progressError) throw progressError;

      // Calculate new current value
      const { data: allProgress, error: fetchError } = await supabase
        .from("goal_progress")
        .select("progress_value")
        .eq("goal_id", selectedGoal.id);

      if (fetchError) throw fetchError;

      const totalProgress = allProgress?.reduce(
        (sum, p) => sum + p.progress_value,
        0
      ) || 0;

      const isCompleted = totalProgress >= selectedGoal.target_value;

      // Update goal
      const { error: updateError } = await supabase
        .from("wellness_goals")
        .update({
          current_value: totalProgress,
          is_completed: isCompleted,
          completed_at: isCompleted ? new Date().toISOString() : null,
        })
        .eq("id", selectedGoal.id);

      if (updateError) throw updateError;

      // Celebration if completed!
      if (isCompleted && !selectedGoal.is_completed) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ["#8B5CF6", "#EC4899", "#10B981", "#F59E0B"],
        });

        toast({
          title: "🎉 Goal Achieved!",
          description: `Congratulations! You've completed "${selectedGoal.title}"!`,
        });
      } else {
        toast({
          title: "Progress logged!",
          description: `Keep going! You're ${Math.round(
            (totalProgress / selectedGoal.target_value) * 100
          )}% there!`,
        });
      }

      setSelectedGoal(null);
      setProgressValue(1);
      setProgressNotes("");
      fetchGoals();
    } catch (error) {
      console.error("Error logging progress:", error);
      toast({
        title: "Error",
        description: "Failed to log progress. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    try {
      const { error } = await supabase
        .from("wellness_goals")
        .delete()
        .eq("id", goalId);

      if (error) throw error;

      toast({
        title: "Goal deleted",
        description: "Your goal has been removed.",
      });

      fetchGoals();
    } catch (error) {
      console.error("Error deleting goal:", error);
      toast({
        title: "Error",
        description: "Failed to delete goal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getGoalIcon = (type: string) => {
    const goalType = goalTypes.find((g) => g.value === type);
    const Icon = goalType?.icon || Target;
    return <Icon className={`h-5 w-5 ${goalType?.color || "text-primary"}`} />;
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
          <Card className="max-w-md text-center">
            <CardContent className="pt-6">
              <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold mb-2">Sign in to Set Goals</h2>
              <p className="text-muted-foreground mb-4">
                Create and track your personal wellness goals
              </p>
              <Button onClick={() => window.location.href = "/auth"}>
                Sign In
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">Wellness Goals</h1>
              <p className="text-muted-foreground">
                Set intentions and track your progress towards better wellbeing
              </p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Goal
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New Goal</DialogTitle>
                  <DialogDescription>
                    Set a personal wellness goal to work towards
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Goal Title</Label>
                    <Input
                      id="title"
                      placeholder="e.g., Practice daily gratitude"
                      value={newGoal.title}
                      onChange={(e) =>
                        setNewGoal({ ...newGoal, title: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description (optional)</Label>
                    <Textarea
                      id="description"
                      placeholder="Why is this goal important to you?"
                      value={newGoal.description}
                      onChange={(e) =>
                        setNewGoal({ ...newGoal, description: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select
                        value={newGoal.goal_type}
                        onValueChange={(value) =>
                          setNewGoal({ ...newGoal, goal_type: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {goalTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Frequency</Label>
                      <Select
                        value={newGoal.frequency}
                        onValueChange={(value) =>
                          setNewGoal({ ...newGoal, frequency: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {frequencies.map((freq) => (
                            <SelectItem key={freq.value} value={freq.value}>
                              {freq.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="target">Target</Label>
                      <Input
                        id="target"
                        type="number"
                        min="1"
                        value={newGoal.target_value}
                        onChange={(e) =>
                          setNewGoal({
                            ...newGoal,
                            target_value: parseInt(e.target.value) || 1,
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Unit</Label>
                      <Select
                        value={newGoal.unit}
                        onValueChange={(value) =>
                          setNewGoal({ ...newGoal, unit: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {units.map((unit) => (
                            <SelectItem key={unit.value} value={unit.value}>
                              {unit.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button
                    onClick={handleCreateGoal}
                    disabled={!newGoal.title.trim()}
                    className="w-full"
                  >
                    Create Goal
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Goals Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded w-3/4 mb-4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : goals.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Target className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No goals yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start your wellness journey by setting your first goal
                </p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Goal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              <AnimatePresence>
                {goals.map((goal, index) => {
                  const progressPercent = Math.min(
                    (goal.current_value / goal.target_value) * 100,
                    100
                  );

                  return (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card
                        className={`relative overflow-hidden transition-all hover:shadow-md ${
                          goal.is_completed ? "border-primary/50 bg-primary/5" : ""
                        }`}
                      >
                        {goal.is_completed && (
                          <div className="absolute top-0 right-0">
                            <Badge className="rounded-none rounded-bl-lg bg-primary">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              Complete
                            </Badge>
                          </div>
                        )}
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              {getGoalIcon(goal.goal_type)}
                              <CardTitle className="text-lg">{goal.title}</CardTitle>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() => handleDeleteGoal(goal.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          {goal.description && (
                            <CardDescription>{goal.description}</CardDescription>
                          )}
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Progress</span>
                              <span className="font-medium">
                                {goal.current_value} / {goal.target_value} {goal.unit}
                              </span>
                            </div>
                            <Progress value={progressPercent} className="h-2" />
                            <div className="flex items-center justify-between">
                              <Badge variant="outline" className="capitalize">
                                {goal.frequency}
                              </Badge>
                              {!goal.is_completed && (
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button
                                      size="sm"
                                      onClick={() => setSelectedGoal(goal)}
                                    >
                                      <TrendingUp className="h-4 w-4 mr-1" />
                                      Log Progress
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Log Progress</DialogTitle>
                                      <DialogDescription>
                                        Record your progress for "{goal.title}"
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4 pt-4">
                                      <div className="space-y-2">
                                        <Label htmlFor="progress">
                                          Progress ({goal.unit})
                                        </Label>
                                        <Input
                                          id="progress"
                                          type="number"
                                          min="1"
                                          value={progressValue}
                                          onChange={(e) =>
                                            setProgressValue(
                                              parseInt(e.target.value) || 1
                                            )
                                          }
                                        />
                                      </div>
                                      <div className="space-y-2">
                                        <Label htmlFor="notes">Notes (optional)</Label>
                                        <Textarea
                                          id="notes"
                                          placeholder="How did it go?"
                                          value={progressNotes}
                                          onChange={(e) =>
                                            setProgressNotes(e.target.value)
                                          }
                                        />
                                      </div>
                                      <Button
                                        onClick={handleLogProgress}
                                        className="w-full"
                                      >
                                        Save Progress
                                      </Button>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Goals;
