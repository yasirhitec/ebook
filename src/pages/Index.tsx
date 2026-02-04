import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AdSlot from "@/components/ads/AdSlot";
 import { useQuery } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { Link } from "react-router-dom";
 import { BookOpen, Download, Eye } from "lucide-react";
 import { Skeleton } from "@/components/ui/skeleton";
  import { Thumbnail } from "@/components/media/Thumbnail";
  import { Seo } from "@/components/seo/Seo";
  import { DEFAULT_OG_IMAGE } from "@/lib/seo";
 import { normalizeImageUrl } from "@/lib/normalize-url";
 
 const Index = () => {
   const { data: categories, isLoading: categoriesLoading } = useQuery({
     queryKey: ["featured-categories"],
     queryFn: async () => {
       const { data, error } = await supabase
         .from("categories")
         .select("*")
         .limit(6);
       if (error) throw error;
       return data;
     },
   });
 
   const { data: latestBooks, isLoading: booksLoading } = useQuery({
     queryKey: ["latest-books"],
     queryFn: async () => {
       const { data, error } = await supabase
         .from("books")
         .select("*, categories(name), subcategories(name)")
         .order("created_at", { ascending: false })
         .limit(8);
       if (error) throw error;
       return data;
     },
   });
 
   return (
     <div className="flex min-h-screen flex-col">
        <Seo
          title="Free eBooks Library"
          description="Discover free eBooks across categories. Read online or download PDFs/EPUBs."
          image={DEFAULT_OG_IMAGE}
        />
       <Header />
       
       <main className="flex-1">
         {/* Hero Section */}
         <section className="bg-gradient-to-b from-primary/5 to-background py-20">
           <div className="container text-center">
             <h1 className="text-5xl font-bold tracking-tight mb-4">
               Discover Your Next Great Read
             </h1>
             <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
               Explore thousands of free eBooks. Read online or download to enjoy offline.
             </p>
             <div className="flex gap-4 justify-center">
               <Button size="lg" asChild>
                 <Link to="/categories">Browse Categories</Link>
               </Button>
               <Button size="lg" variant="outline" asChild>
                 <Link to="/latest">Latest Books</Link>
               </Button>
             </div>
           </div>
         </section>

          {/* Top banner ad between hero and categories */}
          <section className="container py-6">
            <AdSlot label="Top Banner" position="Home · Between Hero & Categories" />
          </section>
 
         {/* Featured Categories */}
         <section className="container py-16">
           <h2 className="text-3xl font-bold mb-8">Featured Categories</h2>
           {categoriesLoading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {Array(6).fill(0).map((_, i) => (
                 <Skeleton key={i} className="h-32" />
               ))}
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {categories?.map((category) => (
                 <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <Link to={`/categories?category=${category.slug}`} className="block aspect-[16/9] bg-muted overflow-hidden rounded-t-lg">
                      <Thumbnail
                        src={normalizeImageUrl((category as any).image_url ?? "") || null}
                        alt={`${category.name} category image`}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <CardHeader>
                      <CardTitle>{category.name}</CardTitle>
                    </CardHeader>
                   <CardContent>
                     <Button variant="outline" className="w-full" asChild>
                       <Link to={`/categories?category=${category.slug}`}>
                         Explore
                       </Link>
                     </Button>
                   </CardContent>
                 </Card>
               ))}
             </div>
           )}
         </section>
 
         {/* Latest Books */}
         <section className="container py-16 bg-muted/40">
           <h2 className="text-3xl font-bold mb-8">Latest Additions</h2>
           {booksLoading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               {Array(8).fill(0).map((_, i) => (
                 <Skeleton key={i} className="h-80" />
               ))}
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               {latestBooks?.map((book) => (
                 <Card key={book.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                   <div className="aspect-[2/3] bg-muted flex items-center justify-center">
                     {book.cover_url ? (
                       <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                     ) : (
                       <BookOpen className="h-16 w-16 text-muted-foreground" />
                     )}
                   </div>
                   <CardHeader>
                     <CardTitle className="line-clamp-2 text-lg">{book.title}</CardTitle>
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
         </section>
       </main>
       
       <Footer />
     </div>
   );
 };
 
 export default Index;
