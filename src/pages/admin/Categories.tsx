 import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
 import { Button } from "@/components/ui/button";
 import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
 import { Input } from "@/components/ui/input";
 import { Label } from "@/components/ui/label";
 import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
 import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { Link } from "react-router-dom";
 import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
 import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Thumbnail } from "@/components/media/Thumbnail";
 import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
  import { z } from "zod";
  import { normalizeImageUrl } from "@/lib/normalize-url";
 
 const AdminCategories = () => {
   const { toast } = useToast();
   const queryClient = useQueryClient();
   const [name, setName] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [imageUrlError, setImageUrlError] = useState<string | null>(null);
   const [editingId, setEditingId] = useState<string | null>(null);
   const [deleteId, setDeleteId] = useState<string | null>(null);

    const imageUrlSchema = z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => {
          const v = (val ?? "").trim();
          if (!v) return true;
          try {
            const u = new URL(v);
            if (u.protocol !== "http:" && u.protocol !== "https:") return false;
            const hostname = u.hostname.toLowerCase();
            const pathname = u.pathname.toLowerCase();
            const hasImageExt = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"].some((ext) => pathname.endsWith(ext));

            // Allow common Google-hosted image URLs (often no extension)
            const isGoogleusercontent = hostname.endsWith("googleusercontent.com");
            const isDriveUc = hostname === "drive.google.com" && pathname === "/uc" && !!u.searchParams.get("id");

            return hasImageExt || isGoogleusercontent || isDriveUc;
          } catch {
            return false;
          }
        },
        {
          message: "Please enter a direct image URL (http/https). For Drive, use a share link and we'll convert it.",
        }
      );

    const validateImageUrl = (raw: string) => {
      const parsed = imageUrlSchema.safeParse(raw);
      if (!parsed.success) {
        setImageUrlError(parsed.error.issues[0]?.message ?? "Invalid image URL");
        return null;
      }
      setImageUrlError(null);
      const v = (raw ?? "").trim();
      return v ? v : null;
    };
 
   const { data: categories } = useQuery({
     queryKey: ["admin-categories"],
     queryFn: async () => {
       const { data, error } = await supabase
         .from("categories")
         .select("*")
         .order("created_at", { ascending: false });
       if (error) throw error;
       return data;
     },
   });
 
    const createMutation = useMutation({
      mutationFn: async ({ name, imageUrl }: { name: string; imageUrl: string }) => {
       const slug = name.toLowerCase().replace(/\s+/g, "-");
       const { error } = await supabase
         .from("categories")
          .insert({ name, slug, image_url: imageUrl.trim() || null });
       if (error) throw error;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
       setName("");
        setImageUrl("");
       toast({ title: "Category created successfully" });
     },
     onError: (error: any) => {
       toast({ title: "Error", description: error.message, variant: "destructive" });
     },
   });
 
   const updateMutation = useMutation({
      mutationFn: async ({ id, name, imageUrl }: { id: string; name: string; imageUrl: string }) => {
       const slug = name.toLowerCase().replace(/\s+/g, "-");
       const { error } = await supabase
         .from("categories")
          .update({ name, slug, image_url: imageUrl.trim() || null })
         .eq("id", id);
       if (error) throw error;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
       setEditingId(null);
       setName("");
        setImageUrl("");
       toast({ title: "Category updated successfully" });
     },
   });
 
   const deleteMutation = useMutation({
     mutationFn: async (id: string) => {
       const { error } = await supabase
         .from("categories")
         .delete()
         .eq("id", id);
       if (error) throw error;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
       toast({ title: "Category deleted successfully" });
     },
   });
 
   const handleSubmit = (e: React.FormEvent) => {
     e.preventDefault();

      const normalized = normalizeImageUrl(imageUrl);
      setImageUrl(normalized);

      const validImageUrl = validateImageUrl(normalized);
      if (imageUrlError) {
        toast({ title: "Invalid image URL", description: imageUrlError, variant: "destructive" });
        return;
      }

     if (editingId) {
         updateMutation.mutate({ id: editingId, name, imageUrl: validImageUrl ?? "" });
     } else {
         createMutation.mutate({ name, imageUrl: validImageUrl ?? "" });
     }
   };
 
   const startEdit = (category: any) => {
     setEditingId(category.id);
     setName(category.name);
      setImageUrl(category.image_url ?? "");
      setImageUrlError(null);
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
           <h1 className="text-4xl font-bold mb-8">Manage Categories</h1>
 
           <div className="grid gap-6">
             <Card>
               <CardHeader>
                 <CardTitle>{editingId ? "Edit" : "Add"} Category</CardTitle>
               </CardHeader>
               <CardContent>
                 <form onSubmit={handleSubmit} className="space-y-4">
                   <div>
                     <Label htmlFor="name">Category Name</Label>
                     <Input
                       id="name"
                       value={name}
                       onChange={(e) => setName(e.target.value)}
                       required
                     />
                   </div>
                    <div className="grid gap-2">
                      <Label htmlFor="imageUrl">Image URL (optional)</Label>
                      <Input
                        id="imageUrl"
                        value={imageUrl}
                        onChange={(e) => {
                          const v = e.target.value;
                          setImageUrl(v);
                          validateImageUrl(v);
                        }}
                        onBlur={() => {
                          const normalized = normalizeImageUrl(imageUrl);
                          if (normalized !== imageUrl) {
                            setImageUrl(normalized);
                            validateImageUrl(normalized);
                          }
                        }}
                        placeholder="https://..."
                      />
                      {imageUrlError && (
                        <p className="text-sm text-destructive">{imageUrlError}</p>
                      )}
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-20 overflow-hidden rounded border bg-muted">
                          <Thumbnail
                            src={imageUrl || null}
                            alt="Category image preview"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Tip: use a direct image link (jpg/png/webp).
                        </p>
                      </div>
                    </div>
                   <div className="flex gap-2">
                     <Button type="submit">
                       {editingId ? "Update" : "Create"}
                     </Button>
                     {editingId && (
                       <Button
                         type="button"
                         variant="outline"
                         onClick={() => {
                           setEditingId(null);
                           setName("");
                            setImageUrl("");
                            setImageUrlError(null);
                         }}
                       >
                         Cancel
                       </Button>
                     )}
                   </div>
                 </form>
               </CardContent>
             </Card>
 
             <Card>
               <CardHeader>
                 <CardTitle>All Categories</CardTitle>
               </CardHeader>
               <CardContent>
                 <Table>
                   <TableHeader>
                     <TableRow>
                        <TableHead>Image</TableHead>
                       <TableHead>Name</TableHead>
                       <TableHead>Slug</TableHead>
                       <TableHead className="text-right">Actions</TableHead>
                     </TableRow>
                   </TableHeader>
                   <TableBody>
                     {categories?.map((category) => (
                       <TableRow key={category.id}>
                          <TableCell>
                            <div className="h-8 w-12 overflow-hidden rounded bg-muted">
                              <Thumbnail
                                src={(category as any).image_url}
                                alt={`${category.name} image`}
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </TableCell>
                         <TableCell>{category.name}</TableCell>
                         <TableCell>{category.slug}</TableCell>
                         <TableCell className="text-right">
                           <div className="flex gap-2 justify-end">
                             <Button
                               size="icon"
                               variant="outline"
                               onClick={() => startEdit(category)}
                             >
                               <Pencil className="h-4 w-4" />
                             </Button>
                             <Button
                               size="icon"
                               variant="destructive"
                               onClick={() => setDeleteId(category.id)}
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
               This will permanently delete this category and all its subcategories.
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
 
 export default AdminCategories;