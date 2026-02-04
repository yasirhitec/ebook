import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
 import { useQuery } from "@tanstack/react-query";
 import { supabase } from "@/integrations/supabase/client";
 import { Link, useSearchParams } from "react-router-dom";
 import { Skeleton } from "@/components/ui/skeleton";
  import { Thumbnail } from "@/components/media/Thumbnail";
  import { Seo } from "@/components/seo/Seo";
  import { DEFAULT_OG_IMAGE, toAbsoluteUrl, truncate } from "@/lib/seo";
 import { normalizeImageUrl } from "@/lib/normalize-url";
  import { useMemo } from "react";
import { BookOpen, Eye, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import AdSlot from "@/components/ads/AdSlot";
 
 const Categories = () => {
   const [searchParams] = useSearchParams();
   const categorySlug = searchParams.get("category");
    const subcategorySlug = searchParams.get("subcategory");
 
   const { data: categories, isLoading } = useQuery({
     queryKey: ["categories"],
     queryFn: async () => {
       const { data, error } = await supabase
         .from("categories")
         .select("*, subcategories(*)");
       if (error) throw error;
       return data;
     },
   });

  const { data: books, isLoading: booksLoading } = useQuery({
    queryKey: ["books-by-category", categorySlug, subcategorySlug],
    queryFn: async () => {
      if (!subcategorySlug) return null;
      
      const cat = categories?.find((c: any) => c.slug === categorySlug);
      const sub = cat?.subcategories?.find((s: any) => s.slug === subcategorySlug);
      
      if (!sub) return null;
      
      const { data, error } = await supabase
        .from("books")
        .select("*, categories(name, slug), subcategories(name, slug)")
        .eq("subcategory_id", sub.id)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!categories && !!subcategorySlug && !!categorySlug,
  });

    const selection = useMemo(() => {
      const cat = categories?.find((c: any) => c.slug === categorySlug) ?? null;
      const sub =
        cat && subcategorySlug
          ? (cat.subcategories ?? []).find((s: any) => s.slug === subcategorySlug) ?? null
          : null;
      return { cat, sub };
    }, [categories, categorySlug, subcategorySlug]);

  // Filter to show only the selected category's subcategories
  const filteredCategories = useMemo(() => {
    if (!categorySlug || subcategorySlug) return categories;
    return categories?.filter((c: any) => c.slug === categorySlug);
  }, [categories, categorySlug, subcategorySlug]);

    const seoTitle = selection.sub
      ? `${selection.sub.name} (${selection.cat?.name})`
      : selection.cat
        ? selection.cat.name
        : "Browse Categories";

    const seoDescription = selection.sub
      ? `Browse books in ${selection.sub.name} under ${selection.cat?.name}. Read online or download for free.`
      : selection.cat
        ? `Explore ${selection.cat.name} subcategories and discover free eBooks. Read online or download.`
        : "Explore eBook categories and subcategories to find your next read.";

    const collectionJsonLd = (selection.cat || selection.sub)
      ? {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: seoTitle,
          description: truncate(seoDescription, 200),
          url: window.location.href,
          isPartOf: {
            "@type": "WebSite",
            name: "eBook Library",
            url: toAbsoluteUrl("/"),
          },
          mainEntity: selection.cat
            ? {
                "@type": "ItemList",
                itemListElement: (selection.cat.subcategories ?? []).map((s: any, index: number) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: s.name,
                  url: toAbsoluteUrl(`/categories?category=${selection.cat.slug}&subcategory=${s.slug}`),
                })),
              }
            : undefined,
        }
      : null;
 
   return (
     <div className="flex min-h-screen flex-col">
        <Seo
          title={seoTitle}
          description={seoDescription}
          image={(selection.cat?.image_url as string | undefined) ?? DEFAULT_OG_IMAGE}
          jsonLd={collectionJsonLd}
        />
       <Header />
       
       <main className="flex-1 container py-12">
        <h1 className="text-4xl font-bold mb-8">
          {selection.sub
            ? `${selection.sub.name}`
            : selection.cat
              ? selection.cat.name
              : "Browse Categories"}
        </h1>

        {/* Top banner ad for category pages */}
        <div className="mb-8">
          <AdSlot label="Top Banner" position="Categories · Top" />
        </div>
         
        {/* Show books if subcategory is selected */}
        {subcategorySlug && books ? (
          <div>
            <div className="mb-6">
              <Link
                to={`/categories?category=${categorySlug}`}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to {selection.cat?.name}
              </Link>
            </div>
            
             {booksLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array(8).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-80" />
                ))}
              </div>
             ) : books && books.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {books.map((book) => (
                  <Card key={book.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <Link to={`/book/${book.id}`} className="block aspect-[2/3] bg-muted flex items-center justify-center">
                      {book.cover_url ? (
                        <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="h-16 w-16 text-muted-foreground" />
                      )}
                    </Link>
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
              <p className="text-center text-muted-foreground py-12">No books found in this subcategory.</p>
            )}

            {/* Bottom banner ad under subcategory book grid */}
            <div className="mt-10">
              <AdSlot label="Bottom Banner" position="Categories · Subcategory Books" />
            </div>
          </div>
        ) : categorySlug && selection.cat ? (
          /* Show subcategories when a category is selected */
          <div>
            <div className="mb-6">
              <Link
                to="/categories"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to all categories
              </Link>
            </div>
            
            {selection.cat.subcategories && selection.cat.subcategories.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {selection.cat.subcategories.map((sub: any) => (
                  <Link
                    key={sub.id}
                    to={`/categories?category=${selection.cat.slug}&subcategory=${sub.slug}`}
                    className="block"
                  >
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <div className="aspect-[16/9] bg-muted overflow-hidden rounded-t-lg">
                        <Thumbnail
                          src={normalizeImageUrl(sub.image_url ?? "") || null}
                          alt={`${sub.name} subcategory image`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <CardHeader>
                        <CardTitle>{sub.name}</CardTitle>
                        <CardDescription>
                          Click to view books
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-12">No subcategories available.</p>
            )}
          </div>
        ) : isLoading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {Array(6).fill(0).map((_, i) => (
               <Skeleton key={i} className="h-48" />
             ))}
           </div>
         ) : (
          /* Show all categories when no filter is applied */
          <div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories?.map((category) => (
              <Link
                key={category.id}
                to={`/categories?category=${category.slug}`}
                className="block"
              >
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="aspect-[16/9] bg-muted overflow-hidden rounded-t-lg">
                    <Thumbnail
                      src={normalizeImageUrl((category as any).image_url ?? "") || null}
                      alt={`${category.name} category image`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                 <CardHeader>
                   <CardTitle>{category.name}</CardTitle>
                   <CardDescription>
                     {category.subcategories?.length || 0} subcategories
                   </CardDescription>
                 </CardHeader>
               </Card>
              </Link>
             ))}
           </div>
          </div>
         )}
       </main>
       
       <Footer />
     </div>
   );
 };
 
 export default Categories;