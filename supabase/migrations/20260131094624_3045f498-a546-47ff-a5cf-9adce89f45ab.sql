-- Fix RLS on quiz_questions and add safe public view + answer check function

-- 1) Public view without correct_option
CREATE OR REPLACE VIEW public.quiz_questions_public
WITH (security_invoker = on) AS
  SELECT
    id,
    quiz_id,
    position,
    created_at,
    updated_at,
    question,
    option_a,
    option_b,
    option_c,
    option_d
  FROM public.quiz_questions;

-- 2) Restrict direct SELECT on base table to admins only
ALTER POLICY "Anyone can view quiz questions"
  ON public.quiz_questions
  USING (false);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'quiz_questions'
      AND policyname = 'Admins can view quiz questions'
  ) THEN
    CREATE POLICY "Admins can view quiz questions"
      ON public.quiz_questions
      FOR SELECT
      USING (public.has_role(auth.uid(), 'admin'));
  END IF;
END $$;

-- 3) RPC to check answers without exposing correct_option
CREATE OR REPLACE FUNCTION public.check_quiz_answer(_question_id uuid, _option text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.quiz_questions qq
    WHERE qq.id = _question_id
      AND qq.correct_option = _option
  );
$$;