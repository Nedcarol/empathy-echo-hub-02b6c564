import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Heart, MessageCircle, Flag, Send, Sparkles, Shield } from "lucide-react";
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

interface Confession {
  id: string;
  content: string;
  upvotes: number;
  is_anonymous: boolean;
  created_at: string;
  responses?: ConfessionResponse[];
  user_upvoted?: boolean;
}

interface ConfessionResponse {
  id: string;
  content: string;
  upvotes: number;
  is_anonymous: boolean;
  created_at: string;
}

const SupportWall = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [newConfession, setNewConfession] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [responseText, setResponseText] = useState<Record<string, string>>({});
  const [expandedConfession, setExpandedConfession] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("");
  const [reportingId, setReportingId] = useState<string | null>(null);

  useEffect(() => {
    fetchConfessions();
  }, [user]);

  const fetchConfessions = async () => {
    try {
      const { data: confessionsData, error } = await supabase
        .from("confessions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Fetch responses for each confession
      const confessionsWithResponses = await Promise.all(
        (confessionsData || []).map(async (confession) => {
          const { data: responses } = await supabase
            .from("confession_responses")
            .select("*")
            .eq("confession_id", confession.id)
            .order("upvotes", { ascending: false });

          // Check if user upvoted
          let user_upvoted = false;
          if (user) {
            const { data: upvote } = await supabase
              .from("confession_upvotes")
              .select("id")
              .eq("confession_id", confession.id)
              .eq("user_id", user.id)
              .maybeSingle();
            user_upvoted = !!upvote;
          }

          return {
            ...confession,
            responses: responses || [],
            user_upvoted,
          };
        })
      );

      setConfessions(confessionsWithResponses);
    } catch (error) {
      console.error("Error fetching confessions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to share your thoughts",
        variant: "destructive",
      });
      return;
    }

    if (!newConfession.trim()) return;

    setPosting(true);
    try {
      const { error } = await supabase.from("confessions").insert({
        user_id: user.id,
        content: newConfession.trim(),
        is_anonymous: isAnonymous,
      });

      if (error) throw error;

      toast({
        title: "Shared successfully",
        description: "Your thoughts have been shared with the community 💜",
      });

      setNewConfession("");
      fetchConfessions();
    } catch (error) {
      console.error("Error posting:", error);
      toast({
        title: "Error",
        description: "Failed to share. Please try again.",
        variant: "destructive",
      });
    } finally {
      setPosting(false);
    }
  };

  const handleUpvote = async (confessionId: string, currentUpvotes: number, userUpvoted: boolean) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to show support",
        variant: "destructive",
      });
      return;
    }

    try {
      if (userUpvoted) {
        // Remove upvote
        await supabase
          .from("confession_upvotes")
          .delete()
          .eq("confession_id", confessionId)
          .eq("user_id", user.id);

        await supabase
          .from("confessions")
          .update({ upvotes: currentUpvotes - 1 })
          .eq("id", confessionId);
      } else {
        // Add upvote
        await supabase.from("confession_upvotes").insert({
          confession_id: confessionId,
          user_id: user.id,
        });

        await supabase
          .from("confessions")
          .update({ upvotes: currentUpvotes + 1 })
          .eq("id", confessionId);
      }

      fetchConfessions();
    } catch (error) {
      console.error("Error upvoting:", error);
    }
  };

  const handleRespond = async (confessionId: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to respond",
        variant: "destructive",
      });
      return;
    }

    const text = responseText[confessionId];
    if (!text?.trim()) return;

    try {
      const { error } = await supabase.from("confession_responses").insert({
        confession_id: confessionId,
        user_id: user.id,
        content: text.trim(),
        is_anonymous: true,
      });

      if (error) throw error;

      toast({
        title: "Response sent",
        description: "Your supportive message has been shared 💜",
      });

      setResponseText((prev) => ({ ...prev, [confessionId]: "" }));
      fetchConfessions();
    } catch (error) {
      console.error("Error responding:", error);
      toast({
        title: "Error",
        description: "Failed to send response. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleReport = async (confessionId: string, responseId?: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to report content",
        variant: "destructive",
      });
      return;
    }

    if (!reportReason) {
      toast({
        title: "Please select a reason",
        description: "Choose a reason for reporting this content",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.from("confession_reports").insert({
        confession_id: responseId ? null : confessionId,
        response_id: responseId || null,
        reporter_id: user.id,
        reason: reportReason,
      });

      if (error) throw error;

      toast({
        title: "Report submitted",
        description: "Thank you for helping keep our community safe",
      });

      setReportingId(null);
      setReportReason("");
    } catch (error) {
      console.error("Error reporting:", error);
      toast({
        title: "Error",
        description: "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHours > 0) return `${diffHours}h ago`;
    return "Just now";
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted/20">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
              <Shield className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Safe Space</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Support Wall
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Share your thoughts anonymously and receive supportive responses from our caring community. 
              You're not alone 💜
            </p>
          </div>

          {/* Post Form */}
          <Card className="mb-8 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="h-5 w-5 text-primary" />
                Share What's on Your Mind
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="What's weighing on your heart today? This is a safe space to share..."
                value={newConfession}
                onChange={(e) => setNewConfession(e.target.value)}
                className="min-h-[120px] resize-none"
                maxLength={1000}
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    id="anonymous"
                    checked={isAnonymous}
                    onCheckedChange={setIsAnonymous}
                  />
                  <Label htmlFor="anonymous" className="text-sm text-muted-foreground">
                    Post anonymously
                  </Label>
                </div>
                <Button onClick={handlePost} disabled={posting || !newConfession.trim()}>
                  {posting ? "Sharing..." : "Share"}
                  <Send className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Confessions List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded w-3/4 mb-4" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : confessions.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  Be the first to share and start a supportive conversation
                </p>
              </CardContent>
            </Card>
          ) : (
            <AnimatePresence>
              <div className="space-y-4">
                {confessions.map((confession, index) => (
                  <motion.div
                    key={confession.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="overflow-hidden hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <Badge variant="secondary" className="text-xs">
                            {confession.is_anonymous ? "Anonymous" : "Member"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatTimeAgo(confession.created_at)}
                          </span>
                        </div>

                        <p className="text-foreground mb-4 whitespace-pre-wrap">
                          {confession.content}
                        </p>

                        <div className="flex items-center gap-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleUpvote(
                                confession.id,
                                confession.upvotes,
                                confession.user_upvoted || false
                              )
                            }
                            className={confession.user_upvoted ? "text-primary" : ""}
                          >
                            <Heart
                              className={`h-4 w-4 mr-1 ${
                                confession.user_upvoted ? "fill-primary" : ""
                              }`}
                            />
                            {confession.upvotes}
                          </Button>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setExpandedConfession(
                                expandedConfession === confession.id
                                  ? null
                                  : confession.id
                              )
                            }
                          >
                            <MessageCircle className="h-4 w-4 mr-1" />
                            {confession.responses?.length || 0}
                          </Button>

                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-destructive"
                                onClick={() => setReportingId(confession.id)}
                              >
                                <Flag className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Report Content</DialogTitle>
                                <DialogDescription>
                                  Help us keep this a safe space. Why are you reporting this?
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <Select value={reportReason} onValueChange={setReportReason}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select a reason" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="harmful">Harmful or dangerous content</SelectItem>
                                    <SelectItem value="harassment">Harassment or bullying</SelectItem>
                                    <SelectItem value="spam">Spam or misleading</SelectItem>
                                    <SelectItem value="inappropriate">Inappropriate content</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button
                                  onClick={() => handleReport(confession.id)}
                                  className="w-full"
                                >
                                  Submit Report
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>

                        {/* Responses Section */}
                        <AnimatePresence>
                          {expandedConfession === confession.id && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-4 pt-4 border-t"
                            >
                              {/* Response Input */}
                              <div className="flex gap-2 mb-4">
                                <Textarea
                                  placeholder="Send some support..."
                                  value={responseText[confession.id] || ""}
                                  onChange={(e) =>
                                    setResponseText((prev) => ({
                                      ...prev,
                                      [confession.id]: e.target.value,
                                    }))
                                  }
                                  className="min-h-[60px] resize-none"
                                  maxLength={500}
                                />
                                <Button
                                  size="icon"
                                  onClick={() => handleRespond(confession.id)}
                                  disabled={!responseText[confession.id]?.trim()}
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              </div>

                              {/* Existing Responses */}
                              {confession.responses && confession.responses.length > 0 ? (
                                <div className="space-y-3">
                                  {confession.responses.map((response) => (
                                    <div
                                      key={response.id}
                                      className="bg-muted/50 rounded-lg p-3"
                                    >
                                      <div className="flex items-center justify-between mb-2">
                                        <Badge variant="outline" className="text-xs">
                                          Supportive Member
                                        </Badge>
                                        <span className="text-xs text-muted-foreground">
                                          {formatTimeAgo(response.created_at)}
                                        </span>
                                      </div>
                                      <p className="text-sm">{response.content}</p>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-sm text-muted-foreground text-center py-2">
                                  Be the first to send support 💜
                                </p>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default SupportWall;
