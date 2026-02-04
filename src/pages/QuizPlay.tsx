import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Seo } from "@/components/seo/Seo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toPng } from "html-to-image";
import { useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";

type Quiz = {
  id: string;
  title: string;
  description: string | null;
};

type Question = {
  id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  position: number;
};

type ShuffledOption = { key: "A" | "B" | "C" | "D"; text: string };

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const QuizPlay = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>({});
  const [finished, setFinished] = useState(false);
  const [answerStates, setAnswerStates] = useState<Record<string, "correct" | "wrong">>({});
  const resultRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["quiz", id],
    queryFn: async () => {
      const { data: quiz, error: quizErr } = await supabase
        .from("quizzes")
        .select("id,title,description")
        .eq("id", id!)
        .single();
      if (quizErr) throw quizErr;
      const { data: questions, error: qErr } = await supabase
        .from("quiz_questions_public" as any)
        .select("id,question,option_a,option_b,option_c,option_d,position")
        .eq("quiz_id", id!)
        .order("position", { ascending: true });
      if (qErr) throw qErr;

      return { quiz: quiz as Quiz, questions: (questions ?? []) as unknown as Question[] };
    },
    enabled: !!id,
  });

  const shuffledQuestions = useMemo(() => {
    if (!data?.questions) return [];
    return shuffle(data.questions);
  }, [data?.questions]);

  const current = shuffledQuestions[index];

  const options = useMemo<ShuffledOption[]>(() => {
    if (!current) return [];
    return shuffle([
      { key: "A", text: current.option_a },
      { key: "B", text: current.option_b },
      { key: "C", text: current.option_c },
      { key: "D", text: current.option_d },
    ]);
  }, [current?.id]);

  const total = shuffledQuestions.length;
  const answeredCount = Object.keys(answers).length;
  const progress = total ? Math.round((answeredCount / total) * 100) : 0;

  const score = useMemo(() => {
    if (!finished) return 0;
    return shuffledQuestions.reduce((acc, q) => {
      return acc + (answerStates[q.id] === "correct" ? 1 : 0);
    }, 0);
  }, [finished, shuffledQuestions, answerStates]);

  const checkAnswerMutation = useMutation({
    mutationFn: async (variables: { questionId: string; option: "A" | "B" | "C" | "D" }) => {
      const { data, error } = await supabase.rpc("check_quiz_answer", {
        _question_id: variables.questionId,
        _option: variables.option,
      });
      if (error) throw error;
      return Boolean(data);
    },
    onError: (e: any) =>
      toast({ title: "Answer check failed", description: e?.message, variant: "destructive" }),
  });

  const downloadPngMutation = useMutation({
    mutationFn: async () => {
      if (!resultRef.current) throw new Error("Result card not ready");
      const dataUrl = await toPng(resultRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `quiz-result-${id}.png`;
      a.click();
    },
    onError: (e: any) => toast({ title: "PNG download failed", description: e?.message, variant: "destructive" }),
  });

  const shareResult = async () => {
    const text = `My score: ${score}/${total} on “${data?.quiz.title ?? "Quiz"}”.`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Quiz Result", text, url: window.location.href });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      toast({ title: "Copied", description: "Result text copied to clipboard" });
    } catch (e: any) {
      toast({ title: "Share failed", description: e?.message, variant: "destructive" });
    }
  };

  const pick = (qid: string, opt: "A" | "B" | "C" | "D") => {
    setAnswers((prev) => ({ ...prev, [qid]: opt }));
    checkAnswerMutation.mutate(
      { questionId: qid, option: opt },
      {
        onSuccess: (isCorrect) => {
          setAnswerStates((prev) => ({ ...prev, [qid]: isCorrect ? "correct" : "wrong" }));
        },
      },
    );
  };

  const next = () => {
    if (!current) return;
    if (!answers[current.id]) {
      toast({ title: "Select an option first" });
      return;
    }
    if (index + 1 >= total) {
      setFinished(true);
      return;
    }
    setIndex((v) => v + 1);
  };

  const restart = () => {
    setIndex(0);
    setAnswers({});
    setFinished(false);
    setAnswerStates({});
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Seo title={data?.quiz.title ?? "Quiz"} description="Practice MCQs and share your result." />
      <Header />
      <main className="flex-1 container py-12">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Button variant="ghost" asChild>
            <Link to="/mcqs">Back</Link>
          </Button>
          <div className="text-sm text-muted-foreground">{answeredCount}/{total} answered</div>
        </div>

        {isLoading ? (
          <Skeleton className="h-64" />
        ) : !data || !total ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-muted-foreground">Quiz not found or has no questions.</p>
            </CardContent>
          </Card>
        ) : finished ? (
          <div className="grid gap-6 md:grid-cols-[1fr_320px]">
            <Card>
              <CardHeader>
                <CardTitle>Result</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  ref={resultRef}
                  className="rounded-lg border bg-card p-6"
                >
                  <div className="text-sm text-muted-foreground">{data.quiz.title}</div>
                  <div className="mt-2 text-4xl font-bold">{score}/{total}</div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    Correct: {score} · Wrong: {total - score}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => shareResult()}>Share</Button>
                  <Button variant="outline" onClick={() => downloadPngMutation.mutate()} disabled={downloadPngMutation.isPending}>
                    Download PNG
                  </Button>
                  <Button variant="ghost" onClick={restart}>Restart</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Tip</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Questions/options shuffle every time you start—practice again to improve.
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">{data.quiz.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {data.quiz.description ? (
                <p className="text-sm text-muted-foreground">{data.quiz.description}</p>
              ) : null}

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="text-muted-foreground">Progress</div>
                  <div className="text-muted-foreground">{Math.min(index + 1, total)}/{total}</div>
                </div>
                <Progress value={progress} />
              </div>

              <div className="rounded-lg border bg-card p-5">
                <div className="text-sm text-muted-foreground">Question {index + 1}</div>
                <h1 className="mt-2 text-xl font-semibold">{current.question}</h1>

                <div className="mt-4 grid gap-2">
                  {options.map((o) => {
                    const selected = answers[current.id] === o.key;
                    const state = answerStates[current.id];

                    let variant: "default" | "outline" = selected ? "default" : "outline";
                    let extraClass = "";

                    if (state === "correct" && selected) {
                      extraClass =
                        "border-green-500 bg-green-500/10 text-green-700 dark:text-green-400";
                    } else if (state === "wrong" && selected) {
                      extraClass =
                        "border-red-500 bg-red-500/10 text-red-700 dark:text-red-400";
                    }
                    return (
                      <Button
                        key={o.key}
                        type="button"
                        variant={variant}
                        className={`justify-start whitespace-normal h-auto ${extraClass}`}
                        disabled={!!answerStates[current.id]}
                        onClick={() => pick(current.id, o.key)}
                      >
                        <span className="mr-2 font-semibold">{o.key}.</span>
                        <span className="text-left">{o.text}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => setIndex((v) => Math.max(0, v - 1))} disabled={index === 0}>
                  Previous
                </Button>
                <Button onClick={next}>{index + 1 >= total ? "Finish" : "Next"}</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default QuizPlay;
