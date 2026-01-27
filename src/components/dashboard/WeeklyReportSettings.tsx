import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Mail, FileText, Loader2, CheckCircle } from "lucide-react";

const WeeklyReportSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [enabled, setEnabled] = useState(false);
  const [sending, setSending] = useState(false);
  const [lastSent, setLastSent] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchLastReport();
      // Check notification preferences for weekly report setting
      fetchPreferences();
    }
  }, [user]);

  const fetchPreferences = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from("notification_preferences")
      .select("wellness_reminders")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data) {
      setEnabled(data.wellness_reminders);
    }
  };

  const fetchLastReport = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("weekly_reports")
      .select("sent_at")
      .eq("user_id", user.id)
      .order("sent_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      setLastSent(new Date(data.sent_at).toLocaleDateString());
    }
  };

  const handleToggle = async (value: boolean) => {
    if (!user) return;
    
    setEnabled(value);

    const { error } = await supabase
      .from("notification_preferences")
      .upsert({
        user_id: user.id,
        wellness_reminders: value,
      }, { onConflict: "user_id" });

    if (error) {
      console.error("Error updating preferences:", error);
      setEnabled(!value);
      return;
    }

    toast({
      title: value ? "Weekly reports enabled" : "Weekly reports disabled",
      description: value
        ? "You'll receive a wellness summary every Sunday"
        : "You won't receive weekly email summaries",
    });
  };

  const handleSendNow = async () => {
    if (!user?.email) {
      toast({
        title: "Email required",
        description: "Please add an email to your account to receive reports",
        variant: "destructive",
      });
      return;
    }

    setSending(true);

    try {
      const { error } = await supabase.functions.invoke("generate-weekly-report", {
        body: { user_id: user.id, email: user.email },
      });

      if (error) throw error;

      toast({
        title: "Report sent! 📧",
        description: "Check your email for your wellness summary",
      });

      setLastSent(new Date().toLocaleDateString());
    } catch (error) {
      console.error("Error sending report:", error);
      toast({
        title: "Failed to send report",
        description: "Please try again later",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Weekly Wellness Report</CardTitle>
        </div>
        <CardDescription>
          Get an AI-powered email summary of your mood trends, progress, and personalized recommendations
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="weekly-report">Enable weekly emails</Label>
            <p className="text-xs text-muted-foreground">
              Sent every Sunday morning
            </p>
          </div>
          <Switch
            id="weekly-report"
            checked={enabled}
            onCheckedChange={handleToggle}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleSendNow}
            disabled={sending}
          >
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Send Report Now
              </>
            )}
          </Button>

          {lastSent && (
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle className="h-3 w-3 text-primary" />
            Last sent: {lastSent}
          </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default WeeklyReportSettings;
