 import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
 import { Button } from "@/components/ui/button";
 import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
 import { Input } from "@/components/ui/input";
 import { Label } from "@/components/ui/label";
 import { Textarea } from "@/components/ui/textarea";
 import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
 import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
 import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { Link } from "react-router-dom";
 import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
 import { useToast } from "@/hooks/use-toast";
 import { useState } from "react";
 import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
  import { parseLinksFromText, linksToText } from "@/features/books/links";
 
 const AdminBooks = () => {
   const { toast } = useToast();
   const queryClient = useQueryClient();
   const [title, setTitle] = useState("");
   const [author, setAuthor] = useState("");
   const [description, setDescription] = useState("");
    const [contentMd, setContentMd] = useState("");
    const [seoTitle, setSeoTitle] = useState("");
    const [seoDescription, setSeoDescription] = useState("");
    const [externalLinksText, setExternalLinksText] = useState("");
    const [internalLinksText, setInternalLinksText] = useState("");
   const [categoryId, setCategoryId] = useState("");
   const [subcategoryId, setSubcategoryId] = useState("");
   const [fileType, setFileType] = useState<"pdf" | "epub">("pdf");
   const [sourceUrl, setSourceUrl] = useState("");
   const [coverUrl, setCoverUrl] = useState("");
   const [editingId, setEditingId] = useState<string | null>(null);
   const [deleteId, setDeleteId] = useState<string | null>(null);
 
   const { data: categories } = useQuery({
     queryKey: ["categories"],
     queryFn: async () => {
       const { data, error } = await supabase.from("categories").select("*");
       if (error) throw error;
       return data;
     },
   });
 
   const { data: subcategories } = useQuery({
     queryKey: ["subcategories", categoryId],
     queryFn: async () => {
       if (!categoryId) return [];
       const { data, error } = await supabase
         .from("subcategories")
         .select("*")
         .eq("category_id", categoryId);
       if (error) throw error;
       return data;
     },
     enabled: !!categoryId,
   });
 
   const { data: books } = useQuery({
     queryKey: ["admin-books"],
     queryFn: async () => {
       const { data, error } = await supabase
         .from("books")
         .select("*, categories(name), subcategories(name)")
         .order("created_at", { ascending: false });
       if (error) throw error;
       return data;
     },
   });
 
   const createMutation = useMutation({
     mutationFn: async (bookData: any) => {
       const { error } = await supabase.from("books").insert(bookData);
       if (error) throw error;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["admin-books"] });
       resetForm();
       toast({ title: "Book created successfully" });
     },
   });
 
   const updateMutation = useMutation({
     mutationFn: async ({ id, bookData }: { id: string; bookData: any }) => {
       const { error } = await supabase
         .from("books")
         .update(bookData)
         .eq("id", id);
       if (error) throw error;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["admin-books"] });
       resetForm();
       toast({ title: "Book updated successfully" });
     },
   });
 
   const deleteMutation = useMutation({
     mutationFn: async (id: string) => {
       const { error } = await supabase.from("books").delete().eq("id", id);
       if (error) throw error;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["admin-books"] });
       toast({ title: "Book deleted successfully" });
     },
   });
 
   const resetForm = () => {
     setTitle("");
     setAuthor("");
     setDescription("");
      setContentMd("");
      setSeoTitle("");
      setSeoDescription("");
      setExternalLinksText("");
      setInternalLinksText("");
     setCategoryId("");
     setSubcategoryId("");
     setFileType("pdf");
     setSourceUrl("");
     setCoverUrl("");
     setEditingId(null);
   };
 
   const handleSubmit = (e: React.FormEvent) => {
     e.preventDefault();
     const bookData = {
       title,
       author: author || null,
       description: description || null,
        content_md: contentMd || null,
        seo_title: seoTitle || null,
        seo_description: seoDescription || null,
        external_links: parseLinksFromText(externalLinksText),
        internal_links: parseLinksFromText(internalLinksText),
       category_id: categoryId || null,
       subcategory_id: subcategoryId || null,
       file_type: fileType,
       source_url: sourceUrl,
       cover_url: coverUrl || null,
     };
 
     if (editingId) {
       updateMutation.mutate({ id: editingId, bookData });
     } else {
       createMutation.mutate(bookData);
     }
   };
 
   const startEdit = (book: any) => {
     setEditingId(book.id);
     setTitle(book.title);
     setAuthor(book.author || "");
     setDescription(book.description || "");
      setContentMd(book.content_md || "");
      setSeoTitle(book.seo_title || "");
      setSeoDescription(book.seo_description || "");
      setExternalLinksText(linksToText(book.external_links));
      setInternalLinksText(linksToText(book.internal_links));
     setCategoryId(book.category_id || "");
     setSubcategoryId(book.subcategory_id || "");
     setFileType(book.file_type);
     setSourceUrl(book.source_url);
     setCoverUrl(book.cover_url || "");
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
           <h1 className="text-4xl font-bold mb-8">Manage Books</h1>
 
           <div className="grid gap-6">
             <Card>
               <CardHeader>
                 <CardTitle>{editingId ? "Edit" : "Add"} Book</CardTitle>
               </CardHeader>
               <CardContent>
                 <form onSubmit={handleSubmit} className="space-y-4">
                   <div className="grid md:grid-cols-2 gap-4">
                     <div>
                       <Label htmlFor="title">Title *</Label>
                       <Input
                         id="title"
                         value={title}
                         onChange={(e) => setTitle(e.target.value)}
                         required
                       />
                     </div>
                     <div>
                       <Label htmlFor="author">Author</Label>
                       <Input
                         id="author"
                         value={author}
                         onChange={(e) => setAuthor(e.target.value)}
                       />
                     </div>
                   </div>
 
                   <div>
                     <Label htmlFor="description">Description</Label>
                     <Textarea
                       id="description"
                       value={description}
                       onChange={(e) => setDescription(e.target.value)}
                       rows={4}
                     />
                   </div>

                    <div>
                      <Label htmlFor="contentMd">Full Article (Markdown)</Label>
                      <Textarea
                        id="contentMd"
                        value={contentMd}
                        onChange={(e) => setContentMd(e.target.value)}
                        rows={12}
                        placeholder={
                          "Use Markdown (no HTML). Examples:\n\n## Heading (H2)\n### Heading (H3)\n\n- Bullet list\n1. Numbered list\n\n[Outbound link](https://example.com)"
                        }
                      />
                      <p className="mt-2 text-sm text-muted-foreground">
                        Note: Book title is the only H1. Any H1 in content will be rendered as H2.
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="seoTitle">SEO Title</Label>
                        <Input
                          id="seoTitle"
                          value={seoTitle}
                          onChange={(e) => setSeoTitle(e.target.value)}
                          placeholder="Optional (defaults to book title)"
                        />
                      </div>
                      <div>
                        <Label htmlFor="seoDescription">SEO Description</Label>
                        <Input
                          id="seoDescription"
                          value={seoDescription}
                          onChange={(e) => setSeoDescription(e.target.value)}
                          placeholder="Optional (defaults to description/article)"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="externalLinks">Outbound Links</Label>
                        <Textarea
                          id="externalLinks"
                          value={externalLinksText}
                          onChange={(e) => setExternalLinksText(e.target.value)}
                          rows={6}
                          placeholder={"One per line:\nLabel | https://example.com\nhttps://example.com"}
                        />
                      </div>
                      <div>
                        <Label htmlFor="internalLinks">Internal Links</Label>
                        <Textarea
                          id="internalLinks"
                          value={internalLinksText}
                          onChange={(e) => setInternalLinksText(e.target.value)}
                          rows={6}
                          placeholder={"One per line:\nLabel | /category/xyz\n/book/123"}
                        />
                      </div>
                    </div>
 
                   <div className="grid md:grid-cols-2 gap-4">
                     <div>
                       <Label htmlFor="category">Category</Label>
                       <Select value={categoryId} onValueChange={setCategoryId}>
                         <SelectTrigger>
                           <SelectValue placeholder="Select category" />
                         </SelectTrigger>
                         <SelectContent>
                           {categories?.map((cat) => (
                             <SelectItem key={cat.id} value={cat.id}>
                               {cat.name}
                             </SelectItem>
                           ))}
                         </SelectContent>
                       </Select>
                     </div>
                     <div>
                       <Label htmlFor="subcategory">Subcategory</Label>
                       <Select value={subcategoryId} onValueChange={setSubcategoryId}>
                         <SelectTrigger>
                           <SelectValue placeholder="Select subcategory" />
                         </SelectTrigger>
                         <SelectContent>
                           {subcategories?.map((sub) => (
                             <SelectItem key={sub.id} value={sub.id}>
                               {sub.name}
                             </SelectItem>
                           ))}
                         </SelectContent>
                       </Select>
                     </div>
                   </div>
 
                   <div className="grid md:grid-cols-2 gap-4">
                     <div>
                       <Label htmlFor="fileType">File Type *</Label>
                       <Select value={fileType} onValueChange={(v: any) => setFileType(v)}>
                         <SelectTrigger>
                           <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="pdf">PDF</SelectItem>
                           <SelectItem value="epub">EPUB</SelectItem>
                         </SelectContent>
                       </Select>
                     </div>
                     <div>
                       <Label htmlFor="sourceUrl">Source URL *</Label>
                       <Input
                         id="sourceUrl"
                         type="url"
                         value={sourceUrl}
                         onChange={(e) => setSourceUrl(e.target.value)}
                         required
                         placeholder="https://..."
                       />
                     </div>
                   </div>
 
                   <div>
                     <Label htmlFor="coverUrl">Cover Image URL</Label>
                     <Input
                       id="coverUrl"
                       type="url"
                       value={coverUrl}
                       onChange={(e) => setCoverUrl(e.target.value)}
                       placeholder="https://..."
                     />
                   </div>
 
                   <div className="flex gap-2">
                     <Button type="submit">
                       {editingId ? "Update" : "Create"}
                     </Button>
                     {editingId && (
                       <Button type="button" variant="outline" onClick={resetForm}>
                         Cancel
                       </Button>
                     )}
                   </div>
                 </form>
               </CardContent>
             </Card>
 
             <Card>
               <CardHeader>
                 <CardTitle>All Books</CardTitle>
               </CardHeader>
               <CardContent>
                 <Table>
                   <TableHeader>
                     <TableRow>
                       <TableHead>Title</TableHead>
                       <TableHead>Author</TableHead>
                       <TableHead>Category</TableHead>
                       <TableHead>Type</TableHead>
                       <TableHead className="text-right">Actions</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {books?.map((book) => (
                       <TableRow key={book.id}>
                         <TableCell>{book.title}</TableCell>
                         <TableCell>{book.author || "—"}</TableCell>
                         <TableCell>{book.categories?.name || "—"}</TableCell>
                         <TableCell className="uppercase">{book.file_type}</TableCell>
                         <TableCell className="text-right">
                           <div className="flex gap-2 justify-end">
                             <Button
                               size="icon"
                               variant="outline"
                               onClick={() => startEdit(book)}
                             >
                               <Pencil className="h-4 w-4" />
                             </Button>
                             <Button
                               size="icon"
                               variant="destructive"
                               onClick={() => setDeleteId(book.id)}
                             >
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
             <AlertDialogTitle>Are you sure?</AlertDialogTitle>
             <AlertDialogDescription>
               This will permanently delete this book.
             </AlertDialogDescription>
           </AlertDialogHeader>
           <AlertDialogFooter>
             <AlertDialogCancel>Cancel</AlertDialogCancel>
             <AlertDialogAction onClick={() => {
               if (deleteId) deleteMutation.mutate(deleteId);
               setDeleteId(null);
             }}>
               Delete
             </AlertDialogAction>
           </AlertDialogFooter>
         </AlertDialogContent>
       </AlertDialog>
     </ProtectedRoute>
   );
 };
 
 export default AdminBooks;