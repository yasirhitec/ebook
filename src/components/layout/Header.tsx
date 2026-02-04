 import { Link } from "react-router-dom";
import { BookOpen, Menu, Search, BadgeCheck } from "lucide-react";
 import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
 
 export function Header() {
   return (
     <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center gap-2">
         <Link to="/" className="flex items-center gap-2 font-bold text-xl">
           <BookOpen className="h-6 w-6" />
           <span>Ai Notes Pk</span>
         </Link>
         
        {/* Desktop */}
        <nav className="ml-auto hidden md:flex items-center gap-6">
           <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">
             Home
           </Link>
           <Link to="/categories" className="text-sm font-medium hover:text-primary transition-colors">
             Categories
           </Link>
           <Link to="/latest" className="text-sm font-medium hover:text-primary transition-colors">
             Latest
           </Link>
            <Link to="/mcqs" className="text-sm font-medium hover:text-primary transition-colors">
              MCQs
            </Link>
           <Button variant="ghost" size="icon" asChild>
             <Link to="/search">
               <Search className="h-5 w-5" />
             </Link>
           </Button>
          <ThemeToggle />
         </nav>

        {/* Mobile */}
        <div className="ml-auto flex items-center gap-1 md:hidden">
          <Button variant="ghost" size="icon" asChild aria-label="Search">
            <Link to="/search">
              <Search className="h-5 w-5" />
            </Link>
          </Button>
          <ThemeToggle />

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[320px]">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>

              <div className="mt-6 flex flex-col gap-2">
                <Button variant="ghost" className="justify-start" asChild>
                  <Link to="/">Home</Link>
                </Button>
                <Button variant="ghost" className="justify-start" asChild>
                  <Link to="/categories">Categories</Link>
                </Button>
                <Button variant="ghost" className="justify-start" asChild>
                  <Link to="/latest">Latest</Link>
                </Button>
                <Button variant="ghost" className="justify-start" asChild>
                  <Link to="/mcqs" className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4" />
                    MCQs
                  </Link>
                </Button>
                <Button variant="ghost" className="justify-start" asChild>
                  <Link to="/search">Search</Link>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
       </div>
     </header>
   );
 }