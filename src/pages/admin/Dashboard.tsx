 import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
 import { Button } from "@/components/ui/button";
 import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
 import { useQuery } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { Link, useNavigate } from "react-router-dom";
  import { BookOpen, FolderOpen, List, LogOut, BadgeCheck } from "lucide-react";
 import { useToast } from "@/hooks/use-toast";
 
 const AdminDashboard = () => {
   const navigate = useNavigate();
   const { toast } = useToast();
 
   const { data: stats } = useQuery({
     queryKey: ["admin-stats"],
     queryFn: async () => {
        const [categories, subcategories, books, quizzes] = await Promise.all([
         supabase.from("categories").select("id", { count: "exact", head: true }),
         supabase.from("subcategories").select("id", { count: "exact", head: true }),
         supabase.from("books").select("id", { count: "exact", head: true }),
          supabase.from("quizzes").select("id", { count: "exact", head: true }),
       ]);
 
       return {
         categories: categories.count || 0,
         subcategories: subcategories.count || 0,
         books: books.count || 0,
          quizzes: quizzes.count || 0,
       };
     },
   });
 
   const handleLogout = async () => {
     await supabase.auth.signOut();
     toast({ title: "Logged out successfully" });
     navigate("/admin/login");
   };
 
   return (
     <ProtectedRoute>
       <div className="flex min-h-screen flex-col">
         <header className="border-b bg-background">
           <div className="container flex h-16 items-center justify-between">
             <div className="flex items-center gap-2 font-bold text-xl">
               <BookOpen className="h-6 w-6" />
               <span>Admin Panel</span>
             </div>
             <Button variant="ghost" onClick={handleLogout}>
               <LogOut className="h-4 w-4 mr-2" />
               Logout
             </Button>
           </div>
         </header>
 
         <main className="flex-1 container py-12">
           <h1 className="text-4xl font-bold mb-8">Dashboard</h1>
 
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
             <Card>
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <FolderOpen className="h-5 w-5" />
                   Categories
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <p className="text-3xl font-bold">{stats?.categories || 0}</p>
               </CardContent>
             </Card>
 
             <Card>
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <List className="h-5 w-5" />
                   Subcategories
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <p className="text-3xl font-bold">{stats?.subcategories || 0}</p>
               </CardContent>
             </Card>
 
             <Card>
               <CardHeader>
                 <CardTitle className="flex items-center gap-2">
                   <BookOpen className="h-5 w-5" />
                   Books
                 </CardTitle>
               </CardHeader>
               <CardContent>
                 <p className="text-3xl font-bold">{stats?.books || 0}</p>
               </CardContent>
             </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BadgeCheck className="h-5 w-5" />
                    MCQs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{(stats as any)?.quizzes || 0}</p>
                </CardContent>
              </Card>
           </div>
 
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
             <Card>
               <CardHeader>
                 <CardTitle>Manage Categories</CardTitle>
                 <CardDescription>Add, edit, or delete categories</CardDescription>
               </CardHeader>
               <CardContent>
                 <Button asChild className="w-full">
                   <Link to="/admin/categories">Manage</Link>
                 </Button>
               </CardContent>
             </Card>
 
             <Card>
               <CardHeader>
                 <CardTitle>Manage Subcategories</CardTitle>
                 <CardDescription>Add, edit, or delete subcategories</CardDescription>
               </CardHeader>
               <CardContent>
                 <Button asChild className="w-full">
                   <Link to="/admin/subcategories">Manage</Link>
                 </Button>
               </CardContent>
             </Card>
 
             <Card>
               <CardHeader>
                 <CardTitle>Manage Books</CardTitle>
                 <CardDescription>Add, edit, or delete books</CardDescription>
               </CardHeader>
               <CardContent>
                 <Button asChild className="w-full">
                   <Link to="/admin/books">Manage</Link>
                 </Button>
               </CardContent>
             </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Manage MCQs</CardTitle>
                  <CardDescription>Create quizzes and import questions via CSV</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link to="/admin/mcqs">Manage</Link>
                  </Button>
                </CardContent>
              </Card>
           </div>
         </main>
       </div>
     </ProtectedRoute>
   );
 };
 
 export default AdminDashboard;