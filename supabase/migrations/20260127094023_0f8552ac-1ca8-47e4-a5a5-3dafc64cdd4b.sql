-- Create confessions table for anonymous support wall
CREATE TABLE public.confessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  upvotes INTEGER NOT NULL DEFAULT 0,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create confession_upvotes table for tracking who upvoted
CREATE TABLE public.confession_upvotes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  confession_id UUID NOT NULL REFERENCES public.confessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(confession_id, user_id)
);

-- Create confession_responses table for supportive responses
CREATE TABLE public.confession_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  confession_id UUID NOT NULL REFERENCES public.confessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  content TEXT NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT true,
  upvotes INTEGER NOT NULL DEFAULT 0,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create confession_reports table for moderation
CREATE TABLE public.confession_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  confession_id UUID REFERENCES public.confessions(id) ON DELETE CASCADE,
  response_id UUID REFERENCES public.confession_responses(id) ON DELETE CASCADE,
  reporter_id UUID NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create wellness_goals table
CREATE TABLE public.wellness_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  goal_type TEXT NOT NULL, -- sleep, exercise, gratitude, meditation, etc.
  target_value INTEGER NOT NULL DEFAULT 1,
  current_value INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'times', -- times, minutes, hours, days
  frequency TEXT NOT NULL DEFAULT 'daily', -- daily, weekly, monthly
  is_completed BOOLEAN NOT NULL DEFAULT false,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create goal_progress table for tracking daily progress
CREATE TABLE public.goal_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  goal_id UUID NOT NULL REFERENCES public.wellness_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  progress_value INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  logged_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(goal_id, logged_at)
);

-- Create donations table
CREATE TABLE public.donations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  message TEXT,
  is_anonymous BOOLEAN NOT NULL DEFAULT false,
  stripe_session_id TEXT,
  stripe_payment_intent_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, completed, failed
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create weekly_reports table to track sent reports
CREATE TABLE public.weekly_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  report_data JSONB NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  week_start DATE NOT NULL,
  week_end DATE NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.confessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confession_upvotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confession_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confession_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellness_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goal_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_reports ENABLE ROW LEVEL SECURITY;

-- Confessions policies (anonymous but viewable by all authenticated users)
CREATE POLICY "Anyone can view non-hidden confessions" ON public.confessions
  FOR SELECT USING (is_hidden = false);

CREATE POLICY "Authenticated users can create confessions" ON public.confessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own confessions" ON public.confessions
  FOR DELETE USING (auth.uid() = user_id);

-- Confession upvotes policies
CREATE POLICY "Anyone can view upvotes" ON public.confession_upvotes
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can upvote" ON public.confession_upvotes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove their upvote" ON public.confession_upvotes
  FOR DELETE USING (auth.uid() = user_id);

-- Confession responses policies
CREATE POLICY "Anyone can view responses" ON public.confession_responses
  FOR SELECT USING (is_flagged = false);

CREATE POLICY "Authenticated users can respond" ON public.confession_responses
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own responses" ON public.confession_responses
  FOR DELETE USING (auth.uid() = user_id);

-- Confession reports policies
CREATE POLICY "Users can create reports" ON public.confession_reports
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view their own reports" ON public.confession_reports
  FOR SELECT USING (auth.uid() = reporter_id);

-- Wellness goals policies
CREATE POLICY "Users can view their own goals" ON public.wellness_goals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own goals" ON public.wellness_goals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals" ON public.wellness_goals
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals" ON public.wellness_goals
  FOR DELETE USING (auth.uid() = user_id);

-- Goal progress policies
CREATE POLICY "Users can view their own progress" ON public.goal_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can log their own progress" ON public.goal_progress
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress" ON public.goal_progress
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own progress" ON public.goal_progress
  FOR DELETE USING (auth.uid() = user_id);

-- Donations policies
CREATE POLICY "Users can view their own donations" ON public.donations
  FOR SELECT USING (auth.uid() = user_id OR is_anonymous = false);

CREATE POLICY "Anyone can create donations" ON public.donations
  FOR INSERT WITH CHECK (true);

CREATE POLICY "System can update donation status" ON public.donations
  FOR UPDATE USING (true);

-- Weekly reports policies
CREATE POLICY "Users can view their own reports" ON public.weekly_reports
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can create reports" ON public.weekly_reports
  FOR INSERT WITH CHECK (true);

-- Add trigger for wellness_goals updated_at
CREATE TRIGGER update_wellness_goals_updated_at
  BEFORE UPDATE ON public.wellness_goals
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();