import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Trash2, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { parseMcqCsv } from "@/features/mcqs/csv";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

type Category = { id: string; name: string };
type Subcategory = { id: string; name: string; category_id: string };

type QuizRow = {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  subcategory_id: string;
  categories?: { name: string } | null;
  subcategories?: { name: string } | null;
};

const AdminMcqs = () => {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [csvText, setCsvText] = useState("");
  const [importQuizId, setImportQuizId] = useState<string>("");

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("id,name").order("name");
      if (error) throw error;
      return (data ?? []) as Category[];
    },
  });

  const { data: subcategories } = useQuery({
    queryKey: ["subcategories", categoryId],
    queryFn: async () => {
      if (!categoryId) return [];
      const { data, error } = await supabase
        .from("subcategories")
        .select("id,name,category_id")
        .eq("category_id", categoryId)
        .order("name");
      if (error) throw error;
      return (data ?? []) as Subcategory[];
    },
    enabled: !!categoryId,
  });

  const { data: quizzes } = useQuery({
    queryKey: ["admin-quizzes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select("id,title,description,category_id,subcategory_id,categories(name),subcategories(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as QuizRow[];
    },
  });

  const createQuiz = useMutation({
    mutationFn: async () => {
      if (!subcategoryId) throw new Error("Please select a subcategory");
      const { error } = await supabase.from("quizzes").insert({
        title: title.trim(),
        description: description.trim() || null,
        category_id: categoryId || null,
        subcategory_id: subcategoryId,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-quizzes"] });
      toast({ title: "Quiz created" });
      setTitle("");
      setDescription("");
      setCategoryId("");
      setSubcategoryId("");
    },
    onError: (e: any) => toast({ title: "Error", description: e?.message, variant: "destructive" }),
  });

  const deleteQuiz = useMutation({
    mutationFn: async (id: string) => {
      // delete questions first to avoid FK issues
      const { error: qErr } = await supabase.from("quiz_questions").delete().eq("quiz_id", id);
      if (qErr) throw qErr;
      const { error } = await supabase.from("quizzes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-quizzes"] });
      toast({ title: "Quiz deleted" });
    },
    onError: (e: any) => toast({ title: "Error", description: e?.message, variant: "destructive" }),
  });

  const importQuestions = useMutation({
    mutationFn: async () => {
      if (!importQuizId) throw new Error("Select a quiz to import into");
      const { rows, errors } = parseMcqCsv(csvText);
      if (errors.length) {
        const preview = errors.slice(0, 5).map((e) => `Line ${e.line}: ${e.message}`).join("\n");
        throw new Error(`CSV errors:\n${preview}${errors.length > 5 ? `\n(+${errors.length - 5} more)` : ""}`);
      }
      if (!rows.length) throw new Error("No valid questions found");

      // replace existing questions for this quiz
      const { error: delErr } = await supabase.from("quiz_questions").delete().eq("quiz_id", importQuizId);
      if (delErr) throw delErr;

      const payload = rows.map((r, idx) => ({
        quiz_id: importQuizId,
        position: idx,
        ...r,
      }));

      const { error: insErr } = await supabase.from("quiz_questions").insert(payload);
      if (insErr) throw insErr;
    },
    onSuccess: () => {
      toast({ title: "CSV imported", description: "Questions replaced for selected quiz" });
      setCsvText("");
    },
    onError: (e: any) => toast({ title: "Import failed", description: e?.message, variant: "destructive" }),
  });

  const csvTemplate = useMemo(
    () =>
      [
        "question,option_a,option_b,option_c,option_d,correct_option",
        '"2+2=?","3","4","5","6","B"',
      ].join("\n"),
    []
  );

  const onCsvFile = async (file: File) => {
    const text = await file.text();
    setCsvText(text);
  };

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <header className="border-b bg-background">
          <div className="container flex h-16 items-center">
            <Button variant="ghost" asChild>
              <Link to="/admin">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 container py-12">
          <h1 className="text-4xl font-bold mb-8">Manage MCQs</h1>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Create Quiz (Subcategory based)</CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    createQuiz.mutate();
                  }}
                >
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="quizTitle">Title *</Label>
                      <Input id="quizTitle" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={categoryId} onValueChange={(v) => {
                        setCategoryId(v);
                        setSubcategoryId("");
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories?.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="subcategory">Subcategory *</Label>
                    <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                      <SelectTrigger>
                        <SelectValue placeholder={categoryId ? "Select subcategory" : "Select category first"} />
                      </SelectTrigger>
                      <SelectContent>
                        {subcategories?.map((s) => (
                          <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Note: one quiz per subcategory (existing quiz must be deleted first).
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="desc">Description</Label>
                    <Textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
                  </div>

                  <Button type="submit" disabled={createQuiz.isPending}>Create</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>CSV Import (A/B/C/D)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Import into quiz</Label>
                    <Select value={importQuizId} onValueChange={setImportQuizId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select quiz" />
                      </SelectTrigger>
                      <SelectContent>
                        {quizzes?.map((q) => (
                          <SelectItem key={q.id} value={q.id}>
                            {q.title}{q.subcategories?.name ? ` · ${q.subcategories.name}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Upload CSV file</Label>
                    <Input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void onCsvFile(f);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(csvTemplate);
                        toast({ title: "Template copied" });
                      }}
                    >
                      <Upload className="h-4 w-4 mr-2" /> Copy template
                    </Button>
                  </div>
                </div>

                <div>
                  <Label>Or paste CSV</Label>
                  <Textarea
                    value={csvText}
                    onChange={(e) => setCsvText(e.target.value)}
                    rows={10}
                    placeholder={csvTemplate}
                  />
                </div>

                <Button onClick={() => importQuestions.mutate()} disabled={importQuestions.isPending}>
                  Import & Replace Questions
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>All Quizzes</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Subcategory</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {quizzes?.map((q) => (
                      <TableRow key={q.id}>
                        <TableCell>{q.title}</TableCell>
                        <TableCell>{q.subcategories?.name ?? "—"}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" asChild>
                              <Link to={`/quiz/${q.id}`} target="_blank" rel="noreferrer">Preview</Link>
                            </Button>
                            <Button size="icon" variant="destructive" onClick={() => setDeleteId(q.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete quiz?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the quiz and its questions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) deleteQuiz.mutate(deleteId);
                setDeleteId(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ProtectedRoute>
  );
};

export default AdminMcqs;
