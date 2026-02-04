import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Seo } from "@/components/seo/Seo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import AdSlot from "@/components/ads/AdSlot";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";

type QuizListItem = {
  id: string;
  title: string;
  description: string | null;
  subcategory_id: string;
  category_id: string | null;
  categories?: { name: string } | null;
  subcategories?: { name: string } | null;
};

const Mcqs = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["mcqs-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select("id,title,description,subcategory_id,category_id, categories(name), subcategories(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as QuizListItem[];
    },
  });

  return (
    <div className="flex min-h-screen flex-col">
      <Seo
        title="MCQs"
        description="Practice MCQs by topic and test your knowledge with instant results."
      />
      <Header />
      <main className="flex-1 container py-12">
        <header className="mb-8">
          <h1 className="text-4xl font-bold">MCQs</h1>
          <p className="mt-2 text-muted-foreground">
            Select a quiz and start practicing. Questions and options shuffle every time.
          </p>
        </header>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        ) : data && data.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {data.map((q) => (
              <Card key={q.id}>
                <CardHeader>
                  <CardTitle className="text-xl">{q.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm text-muted-foreground">
                    <div>
                      {q.categories?.name ? <span>{q.categories.name}</span> : <span>—</span>}
                      {q.subcategories?.name ? <span> · {q.subcategories.name}</span> : null}
                    </div>
                  </div>

                  {q.description ? (
                    <p className="text-sm text-muted-foreground">{q.description}</p>
                  ) : null}

                  <Button asChild>
                    <Link to={`/quiz/${q.id}`}>Start Quiz</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-muted-foreground">No quizzes available yet.</p>
            </CardContent>
          </Card>
        )}

        {/* MCQs page bottom ad */}
        <div className="mt-10">
          <AdSlot label="Bottom Banner" position="MCQs · Below List" />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Mcqs;
