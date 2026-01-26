import { useState, useEffect } from "react";
import { Bell, BellOff, Clock, Flame, Users, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface NotificationPreferences {
  wellness_reminders: boolean;
  streak_alerts: boolean;
  circle_notifications: boolean;
  challenge_updates: boolean;
  reminder_time: string;
}

const NotificationSettings = () => {
  const { user } = useAuth();
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    wellness_reminders: true,
    streak_alerts: true,
    circle_notifications: true,
    challenge_updates: true,
    reminder_time: "09:00",
  });

  useEffect(() => {
    // Check if push notifications are supported
    setIsSupported("Notification" in window && "serviceWorker" in navigator);
    checkSubscription();
    fetchPreferences();
  }, [user]);

  const checkSubscription = async () => {
    if (!user) return;
    
    try {
      const { data } = await supabase
        .from("push_subscriptions")
        .select("id")
        .eq("user_id", user.id)
        .single();

      setIsSubscribed(!!data);
    } catch (error) {
      setIsSubscribed(false);
    }
  };

  const fetchPreferences = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from("notification_preferences")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (data) {
        setPreferences({
          wellness_reminders: data.wellness_reminders,
          streak_alerts: data.streak_alerts,
          circle_notifications: data.circle_notifications,
          challenge_updates: data.challenge_updates,
          reminder_time: data.reminder_time.slice(0, 5),
        });
      }
    } catch (error) {
      // No preferences yet, use defaults
    }
  };

  const requestPermission = async () => {
    if (!isSupported || !user) return;
    setIsLoading(true);

    try {
      const permission = await Notification.requestPermission();
      
      if (permission === "granted") {
        // Register service worker
        const registration = await navigator.serviceWorker.register("/sw.js");
        
        // Get push subscription
        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(
            // This would be your VAPID public key - for demo, we'll use a placeholder
            "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U"
          ),
        });

        const subscriptionJson = subscription.toJSON();

        // Save subscription to database
        await supabase.from("push_subscriptions").insert({
          user_id: user.id,
          endpoint: subscriptionJson.endpoint!,
          p256dh: subscriptionJson.keys!.p256dh,
          auth: subscriptionJson.keys!.auth,
        });

        // Save default preferences
        await supabase.from("notification_preferences").upsert({
          user_id: user.id,
          ...preferences,
          reminder_time: preferences.reminder_time + ":00",
        });

        setIsSubscribed(true);
        toast.success("Notifications enabled! 🔔");
      } else {
        toast.error("Notification permission denied");
      }
    } catch (error) {
      console.error("Error enabling notifications:", error);
      toast.error("Failed to enable notifications");
    } finally {
      setIsLoading(false);
    }
  };

  const disableNotifications = async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      await supabase
        .from("push_subscriptions")
        .delete()
        .eq("user_id", user.id);

      setIsSubscribed(false);
      toast.success("Notifications disabled");
    } catch (error) {
      console.error("Error disabling notifications:", error);
      toast.error("Failed to disable notifications");
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreference = async (key: keyof NotificationPreferences, value: boolean | string) => {
    if (!user) return;

    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);

    try {
      await supabase.from("notification_preferences").upsert({
        user_id: user.id,
        ...newPreferences,
        reminder_time: newPreferences.reminder_time + ":00",
      });
    } catch (error) {
      console.error("Error updating preferences:", error);
    }
  };

  const urlBase64ToUint8Array = (base64String: string) => {
    const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  };

  if (!isSupported) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-3 text-muted-foreground">
          <BellOff className="w-5 h-5" />
          <p>Push notifications are not supported in your browser.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold">Notifications</h3>
            <p className="text-sm text-muted-foreground">Stay on track with reminders</p>
          </div>
        </div>

        {isSubscribed ? (
          <Button variant="outline" onClick={disableNotifications} disabled={isLoading}>
            <BellOff className="w-4 h-4 mr-2" /> Disable
          </Button>
        ) : (
          <Button variant="hero" onClick={requestPermission} disabled={isLoading}>
            <Bell className="w-4 h-4 mr-2" /> Enable
          </Button>
        )}
      </div>

      {isSubscribed && (
        <div className="space-y-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <Label htmlFor="reminder-time">Daily reminder time</Label>
            </div>
            <Input
              id="reminder-time"
              type="time"
              value={preferences.reminder_time}
              onChange={(e) => updatePreference("reminder_time", e.target.value)}
              className="w-28"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <Label htmlFor="wellness-reminders">Wellness check-in reminders</Label>
            </div>
            <Switch
              id="wellness-reminders"
              checked={preferences.wellness_reminders}
              onCheckedChange={(checked) => updatePreference("wellness_reminders", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Flame className="w-4 h-4 text-muted-foreground" />
              <Label htmlFor="streak-alerts">Streak alerts</Label>
            </div>
            <Switch
              id="streak-alerts"
              checked={preferences.streak_alerts}
              onCheckedChange={(checked) => updatePreference("streak_alerts", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-muted-foreground" />
              <Label htmlFor="circle-notifications">Circle notifications</Label>
            </div>
            <Switch
              id="circle-notifications"
              checked={preferences.circle_notifications}
              onCheckedChange={(checked) => updatePreference("circle_notifications", checked)}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Target className="w-4 h-4 text-muted-foreground" />
              <Label htmlFor="challenge-updates">Challenge updates</Label>
            </div>
            <Switch
              id="challenge-updates"
              checked={preferences.challenge_updates}
              onCheckedChange={(checked) => updatePreference("challenge_updates", checked)}
            />
          </div>
        </div>
      )}
    </Card>
  );
};

export default NotificationSettings;
