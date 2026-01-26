-- Create wellness challenges table
CREATE TABLE public.wellness_challenges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  duration_days INTEGER NOT NULL DEFAULT 7,
  challenge_type TEXT NOT NULL, -- 'gratitude', 'meditation', 'journaling', 'mood', 'exercise'
  points_per_day INTEGER NOT NULL DEFAULT 10,
  badge_reward TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user challenge participation table
CREATE TABLE public.user_challenges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  challenge_id UUID NOT NULL REFERENCES public.wellness_challenges(id) ON DELETE CASCADE,
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_days INTEGER NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 0,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  last_check_in DATE,
  UNIQUE(user_id, challenge_id)
);

-- Create daily affirmations table to cache personalized affirmations
CREATE TABLE public.user_affirmations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  affirmation TEXT NOT NULL,
  generated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_favorite BOOLEAN NOT NULL DEFAULT false
);

-- Create push notification subscriptions table
CREATE TABLE public.push_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, endpoint)
);

-- Create notification preferences table
CREATE TABLE public.notification_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  wellness_reminders BOOLEAN NOT NULL DEFAULT true,
  streak_alerts BOOLEAN NOT NULL DEFAULT true,
  circle_notifications BOOLEAN NOT NULL DEFAULT true,
  challenge_updates BOOLEAN NOT NULL DEFAULT true,
  reminder_time TIME NOT NULL DEFAULT '09:00:00',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.wellness_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_affirmations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

-- Wellness challenges are public to view
CREATE POLICY "Anyone can view active challenges"
ON public.wellness_challenges FOR SELECT
USING (is_active = true);

-- User challenges policies
CREATE POLICY "Users can view all challenge participants"
ON public.user_challenges FOR SELECT
USING (true);

CREATE POLICY "Users can join challenges"
ON public.user_challenges FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress"
ON public.user_challenges FOR UPDATE
USING (auth.uid() = user_id);

-- User affirmations policies
CREATE POLICY "Users can view their own affirmations"
ON public.user_affirmations FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own affirmations"
ON public.user_affirmations FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own affirmations"
ON public.user_affirmations FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own affirmations"
ON public.user_affirmations FOR DELETE
USING (auth.uid() = user_id);

-- Push subscriptions policies
CREATE POLICY "Users can view their own subscriptions"
ON public.push_subscriptions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own subscriptions"
ON public.push_subscriptions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own subscriptions"
ON public.push_subscriptions FOR DELETE
USING (auth.uid() = user_id);

-- Notification preferences policies
CREATE POLICY "Users can view their own preferences"
ON public.notification_preferences FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own preferences"
ON public.notification_preferences FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences"
ON public.notification_preferences FOR UPDATE
USING (auth.uid() = user_id);

-- Insert some default challenges
INSERT INTO public.wellness_challenges (title, description, duration_days, challenge_type, points_per_day, badge_reward) VALUES
('7 Days of Gratitude', 'Write down 3 things you''re grateful for each day', 7, 'gratitude', 15, 'Gratitude Goddess'),
('Mindful Week', 'Complete a 5-minute meditation daily', 7, 'meditation', 20, 'Zen Queen'),
('Journal Journey', 'Write in your journal every day for a week', 7, 'journaling', 15, 'Story Weaver'),
('Mood Tracker Pro', 'Log your mood twice daily for 7 days', 7, 'mood', 10, 'Self-Aware Star'),
('21-Day Wellness Warrior', 'Complete any wellness activity for 21 days straight', 21, 'exercise', 25, 'Wellness Warrior'),
('Morning Affirmations', 'Start each day with positive affirmations', 14, 'gratitude', 10, 'Positivity Queen');