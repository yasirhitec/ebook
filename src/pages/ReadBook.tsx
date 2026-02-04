import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
 import { useQuery } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { useParams, Link } from "react-router-dom";
 import { ArrowLeft, ExternalLink } from "lucide-react";
 import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState } from "react";
import { Seo } from "@/components/seo/Seo";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { MarkdownContent } from "@/components/content/MarkdownContent";
import type { BookLink } from "@/features/books/links";
import { normalizeSourceUrl } from "@/lib/normalize-url";
import AdSlot from "@/components/ads/AdSlot";
 
 const ReadBook = () => {
   const { id } = useParams();
  const [embedPdf, setEmbedPdf] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("ebook:embedPdf");
    if (saved === "0") setEmbedPdf(false);
  }, []);

  useEffect(() => {
    localStorage.setItem("ebook:embedPdf", embedPdf ? "1" : "0");
  }, [embedPdf]);
 
   const { data: book, isLoading } = useQuery({
     queryKey: ["book", id],
     queryFn: async () => {
       const { data, error } = await supabase
         .from("books")
         .select("*")
         .eq("id", id!)
         .single();
       if (error) throw error;
       return data;
     },
   });
 
   return (
     <div className="flex min-h-screen flex-col">
        <Seo
           title={book ? (book.seo_title ? `Read: ${book.seo_title}` : `Read: ${book.title}`) : "Read Book"}
           description={
             book?.seo_description
               ? book.seo_description
               : book?.description
                 ? book.description
                 : book?.content_md
                   ? book.content_md
                   : "Read this book online."
           }
          image={book?.cover_url ?? DEFAULT_OG_IMAGE}
        />
       <Header />
       
       <main className="flex-1 container py-12">
         <Button variant="ghost" asChild className="mb-6">
           <Link to={`/book/${id}`}>
             <ArrowLeft className="h-4 w-4 mr-2" />
             Back to Book Details
           </Link>
         </Button>
         
          {isLoading ? (
            <Skeleton className="w-full h-[800px]" />
          ) : book ? (
            <div className="grid gap-8 md:grid-cols-[minmax(0,3fr)_minmax(260px,1fr)]">
              <div>
             <h1 className="text-3xl font-bold mb-6">{book.title}</h1>
             
             {book.file_type === 'pdf' ? (
                <div className="space-y-4">
                   <div className="rounded-lg border bg-card px-4 py-3">
                     <div className="flex items-center gap-3 justify-center">
                      <Switch id="embed-pdf" checked={embedPdf} onCheckedChange={setEmbedPdf} />
                      <Label htmlFor="embed-pdf" className="text-sm">
                        Embed PDF viewer (iframe)
                      </Label>
                    </div>
                  </div>

                  {embedPdf ? (
                    <div className="w-full h-[70vh] md:h-[800px] border rounded-lg overflow-hidden bg-muted relative">
                  <iframe 
                        src={normalizeSourceUrl(book.source_url)}
                    className="w-full h-full" 
                    title={book.title}
                        allow="autoplay"
                  />
                      {/* Cover Google Drive's built-in buttons */}
                      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-transparent to-muted pointer-events-none" />
                    </div>
                  ) : (
                    <div className="text-center py-12 border rounded-lg bg-muted">
                      <p className="text-muted-foreground mb-4">
                        Embedded viewer is off. Use “Open PDF” to view in a new tab.
                      </p>
                      <Button asChild>
                        <a href={book.source_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          Open PDF
                        </a>
                      </Button>
                    </div>
                  )}
                </div>
             ) : (
               <div className="text-center py-12 border rounded-lg bg-muted">
                 <p className="text-muted-foreground mb-4">
                   EPUB reader requires a browser extension or external viewer
                 </p>
                 <Button asChild>
                   <a href={book.source_url} target="_blank" rel="noopener noreferrer">
                     <ExternalLink className="h-4 w-4 mr-2" />
                     Open EPUB
                   </a>
                 </Button>
               </div>
             )}

              {book.content_md ? (
                <section className="mt-10">
                  <h2 className="text-2xl font-semibold tracking-tight">Article</h2>
                  <MarkdownContent
                    markdown={book.content_md}
                    className="mt-4 rounded-lg border bg-card p-4"
                  />
                </section>
              ) : null}

              {Array.isArray((book as any).internal_links) && (book as any).internal_links.length > 0 ? (
                <section className="mt-10">
                  <h2 className="text-2xl font-semibold tracking-tight">Related</h2>
                  <ul className="mt-4 space-y-2">
                    {((book as any).internal_links as BookLink[]).map((l, idx) => (
                      <li key={`${l.url}-${idx}`}>
                        {l.url.startsWith("/") ? (
                          <Link to={l.url} className="underline underline-offset-4">
                            {l.label}
                          </Link>
                        ) : (
                          <a
                            href={l.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-4"
                          >
                            {l.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              </div>

              {/* Sidebar ad beside reader for higher CTR */}
              <div className="space-y-4">
                <AdSlot label="Sidebar" position="Reader · Right Column" />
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
 
 export default ReadBook;