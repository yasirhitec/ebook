import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import AdSlot from "@/components/ads/AdSlot";
 import { useQuery } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { useParams, Link } from "react-router-dom";
  import { BookOpen, Download, Eye, ArrowLeft, BadgeCheck } from "lucide-react";
 import { Skeleton } from "@/components/ui/skeleton";
  import { Seo } from "@/components/seo/Seo";
  import { DEFAULT_OG_IMAGE, toAbsoluteUrl, truncate } from "@/lib/seo";
 import { MarkdownContent } from "@/components/content/MarkdownContent";
  import type { BookLink } from "@/features/books/links";
import { useState, useEffect } from "react";
import { normalizeSourceUrl } from "@/lib/normalize-url";
 
 const BookDetail = () => {
   const { id } = useParams();
  const [countdown, setCountdown] = useState(10);
  const [downloadEnabled, setDownloadEnabled] = useState(false);

 
   const { data: book, isLoading } = useQuery({
     queryKey: ["book", id],
     queryFn: async () => {
       const { data, error } = await supabase
         .from("books")
         .select("*, categories(name), subcategories(name)")
         .eq("id", id!)
         .single();
       if (error) throw error;
       return data;
     },
   });

   const { data: subcategoryQuiz } = useQuery({
     queryKey: ["subcategory-quiz", book?.subcategory_id],
     queryFn: async () => {
       const subId = (book as any)?.subcategory_id as string | null | undefined;
       if (!subId) return null;
       const { data: quiz, error } = await supabase
         .from("quizzes")
         .select("id")
         .eq("subcategory_id", subId)
         .maybeSingle();
       if (error) throw error;
       return quiz;
     },
     enabled: !!book?.subcategory_id,
   });
 
  useEffect(() => {
    if (!book) return;
    
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setDownloadEnabled(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [book]);

   return (
     <div className="flex min-h-screen flex-col">
        <Seo
           title={book ? (book.seo_title || book.title) : "Book Details"}
           description={
             book?.seo_description
               ? truncate(book.seo_description, 155)
               : book?.description
                 ? truncate(book.description, 155)
                 : book?.content_md
                   ? truncate(book.content_md, 155)
                   : "View details, read online, or download this free eBook."
           }
          image={book?.cover_url ?? DEFAULT_OG_IMAGE}
          jsonLd={
            book
              ? {
                  "@context": "https://schema.org",
                  "@type": "Book",
                  name: book.title,
                  author: book.author ? { "@type": "Person", name: book.author } : undefined,
                  description: book.description ?? undefined,
                  image: book.cover_url ? toAbsoluteUrl(book.cover_url) : undefined,
                  url: toAbsoluteUrl(`/book/${book.id}`),
                  bookFormat:
                    book.file_type === "pdf"
                      ? "https://schema.org/EBook"
                      : "https://schema.org/EBook",
                  genre: book.categories?.name ?? undefined,
                  inLanguage: "en",
                }
              : null
          }
        />
       <Header />
       
       <main className="flex-1 container py-12">
         <Button variant="ghost" asChild className="mb-6">
           <Link to="/">
             <ArrowLeft className="h-4 w-4 mr-2" />
             Back to Home
           </Link>
         </Button>
         
         {isLoading ? (
           <div className="grid md:grid-cols-[300px_1fr] gap-8">
             <Skeleton className="aspect-[2/3]" />
             <div className="space-y-4">
               <Skeleton className="h-12 w-3/4" />
               <Skeleton className="h-6 w-1/2" />
               <Skeleton className="h-32 w-full" />
             </div>
           </div>
         ) : book ? (
           <div className="grid md:grid-cols-[300px_1fr] gap-8">
             <div className="aspect-[2/3] bg-muted flex items-center justify-center rounded-lg overflow-hidden">
               {book.cover_url ? (
                 <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
               ) : (
                 <BookOpen className="h-24 w-24 text-muted-foreground" />
               )}
             </div>
             
             <div>
               <h1 className="text-4xl font-bold mb-2">{book.title}</h1>
               {book.author && (
                 <p className="text-xl text-muted-foreground mb-4">by {book.author}</p>
               )}
               
               <div className="flex gap-2 mb-6">
                 {book.categories && (
                   <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm">
                     {book.categories.name}
                   </span>
                 )}
                 {book.subcategories && (
                   <span className="inline-flex items-center rounded-full bg-secondary px-3 py-1 text-sm">
                     {book.subcategories.name}
                   </span>
                 )}
                 <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm uppercase">
                   {book.file_type}
                 </span>
               </div>
               
                <div className="flex flex-wrap gap-4">
                 <Button size="lg" asChild>
                   <Link to={`/read/${book.id}`}>
                     <Eye className="h-5 w-5 mr-2" />
                     Read Online
                   </Link>
                 </Button>
                 <Button size="lg" variant="outline" asChild disabled={!downloadEnabled}>
                   <a 
                     href={book.source_url} 
                     download
                     target="_blank"
                     rel="noopener noreferrer"
                   >
                     <Download className="h-5 w-5 mr-2" />
                    {downloadEnabled ? 'Download' : `Wait ${countdown}s`}
                   </a>
                 </Button>

                  {subcategoryQuiz?.id ? (
                    <Button size="lg" variant="secondary" asChild>
                      <Link to={`/quiz/${subcategoryQuiz.id}`}>
                        <BadgeCheck className="h-5 w-5 mr-2" />
                        MCQs
                      </Link>
                    </Button>
                  ) : null}
               </div>

               {book.description && (
                <div className="mt-8">
                  <h2 className="text-xl font-semibold mb-2">Description</h2>
                  <p className="text-muted-foreground">{book.description}</p>
                </div>
               )}

                {/* In-article ad close to content for better visibility */}
                <div className="mt-8">
                  <AdSlot label="In-Article" position="Book Detail · Below Intro" />
                </div>

                {book.content_md && (
                  <section className="mt-8">
                    <h2 className="text-xl font-semibold mb-3">Article</h2>
                    <MarkdownContent markdown={book.content_md} className="rounded-lg border bg-card p-4" />
                  </section>
                )}

                {Array.isArray((book as any).external_links) && (book as any).external_links.length > 0 ? (
                  <section className="mt-8">
                    <h2 className="text-xl font-semibold mb-3">Useful Links</h2>
                    <ul className="space-y-2">
                      {((book as any).external_links as BookLink[]).map((l, idx) => (
                        <li key={`${l.url}-${idx}`}>
                          <a
                            href={l.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-4"
                          >
                            {l.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}

                {/* Bottom content ad */}
                <div className="mt-8">
                  <AdSlot label="Bottom Banner" position="Book Detail · Below Content" />
                </div>
             </div>
           </div>
         ) : (
           <div className="text-center py-12">
             <p className="text-muted-foreground">Book not found</p>
           </div>
         )}
       </main>
       
       <Footer />
     </div>
   );
 };
 
 export default BookDetail;