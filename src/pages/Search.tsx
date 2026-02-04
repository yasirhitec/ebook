import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
 import { Input } from "@/components/ui/input";
 import { useState } from "react";
 import { useQuery } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { Link } from "react-router-dom";
 import { BookOpen, Download, Eye, Search as SearchIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import AdSlot from "@/components/ads/AdSlot";
  import { Seo } from "@/components/seo/Seo";
  import { DEFAULT_OG_IMAGE } from "@/lib/seo";
 
 const Search = () => {
   const [searchTerm, setSearchTerm] = useState("");
   const [activeSearch, setActiveSearch] = useState("");
 
   const { data: books, isLoading } = useQuery({
     queryKey: ["search-books", activeSearch],
     queryFn: async () => {
       if (!activeSearch) return [];
       
       const { data, error } = await supabase
         .from("books")
         .select("*, categories(name), subcategories(name)")
         .or(`title.ilike.%${activeSearch}%,author.ilike.%${activeSearch}%,description.ilike.%${activeSearch}%`)
         .order("created_at", { ascending: false });
       
       if (error) throw error;
       return data;
     },
     enabled: activeSearch.length > 0,
   });
 
   const handleSearch = (e: React.FormEvent) => {
     e.preventDefault();
     setActiveSearch(searchTerm);
   };
 
   return (
     <div className="flex min-h-screen flex-col">
        <Seo
          title={activeSearch ? `Search: ${activeSearch}` : "Search Books"}
          description={
            activeSearch
              ? `Search results for “${activeSearch}” in our free eBook library.`
              : "Search free eBooks by title, author, or keyword."
          }
          image={books?.[0]?.cover_url ?? DEFAULT_OG_IMAGE}
        />
       <Header />
       
        <main className="flex-1 container py-12">
         <h1 className="text-4xl font-bold mb-8">Search Books</h1>

         {/* Search page top banner ad */}
         <div className="mb-6">
           <AdSlot label="Top Banner" position="Search · Top" />
         </div>
         
         <form onSubmit={handleSearch} className="mb-8 flex gap-2">
           <Input
             type="text"
             placeholder="Search by title, author, or keyword..."
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="flex-1"
           />
           <Button type="submit">
             <SearchIcon className="h-4 w-4 mr-2" />
             Search
           </Button>
         </form>
         
          {isLoading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {Array(8).fill(0).map((_, i) => (
               <Skeleton key={i} className="h-96" />
             ))}
           </div>
         ) : activeSearch ? (
           books && books.length > 0 ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               {books.map((book) => (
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
           ) : (
             <div className="text-center py-12">
               <p className="text-muted-foreground">No books found for "{activeSearch}"</p>
             </div>
           )
         ) : (
           <div className="text-center py-12">
             <p className="text-muted-foreground">Enter a search term to find books</p>
           </div>
         )}

          {/* Bottom ad under results */}
          <div className="mt-10">
            <AdSlot label="Bottom Banner" position="Search · Below Results" />
          </div>
       </main>
       
       <Footer />
     </div>
   );
 };
 
 export default Search;