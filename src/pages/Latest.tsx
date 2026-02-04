import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import AdSlot from "@/components/ads/AdSlot";
 import { useQuery } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { Link } from "react-router-dom";
 import { BookOpen, Download, Eye } from "lucide-react";
 import { Skeleton } from "@/components/ui/skeleton";
  import { Seo } from "@/components/seo/Seo";
  import { DEFAULT_OG_IMAGE } from "@/lib/seo";
 
 const Latest = () => {
   const { data: books, isLoading } = useQuery({
     queryKey: ["latest-books-all"],
     queryFn: async () => {
       const { data, error } = await supabase
         .from("books")
         .select("*, categories(name), subcategories(name)")
         .order("created_at", { ascending: false })
         .limit(20);
       if (error) throw error;
       return data;
     },
   });
 
   return (
     <div className="flex min-h-screen flex-col">
        <Seo
          title="Latest Books"
          description="Browse the latest added books and start reading instantly."
          image={books?.[0]?.cover_url ?? DEFAULT_OG_IMAGE}
        />
       <Header />
       
       <main className="flex-1 container py-12">
         <h1 className="text-4xl font-bold mb-8">Latest Books</h1>

         {/* Top banner ad for latest page */}
         <div className="mb-8">
           <AdSlot label="Top Banner" position="Latest · Top" />
         </div>
         
         {isLoading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {Array(20).fill(0).map((_, i) => (
               <Skeleton key={i} className="h-96" />
             ))}
           </div>
         ) : (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {books?.map((book) => (
               <Card key={book.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                 <div className="aspect-[2/3] bg-muted flex items-center justify-center">
                   {book.cover_url ? (
                     <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                   ) : (
                     <BookOpen className="h-16 w-16 text-muted-foreground" />
                   )}
                 </div>
                 <CardHeader>
                   <CardTitle className="line-clamp-2 text-lg">
                     <Link to={`/book/${book.id}`} className="hover:text-primary transition-colors">
                       {book.title}
                     </Link>
                   </CardTitle>
                   {book.author && (
                     <CardDescription>{book.author}</CardDescription>
                   )}
                 </CardHeader>
                 <CardContent className="flex gap-2">
                   <Button size="sm" variant="outline" className="flex-1" asChild>
                     <Link to={`/read/${book.id}`}>
                       <Eye className="h-4 w-4 mr-1" />
                       Read
                     </Link>
                   </Button>
                   <Button size="sm" variant="outline" className="flex-1" asChild>
                     <a href={book.source_url} download target="_blank" rel="noopener noreferrer">
                       <Download className="h-4 w-4 mr-1" />
                       Download
                     </a>
                   </Button>
                 </CardContent>
               </Card>
             ))}
           </div>
         )}
       </main>
       
       <Footer />
     </div>
   );
 };
 
 export default Latest;