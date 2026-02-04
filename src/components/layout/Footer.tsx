 import { Link } from "react-router-dom";
 import { BookOpen } from "lucide-react";
 
 export function Footer() {
   return (
     <footer className="border-t bg-muted/40 mt-auto">
       <div className="container py-12">
         <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
           <div>
             <div className="flex items-center gap-2 font-bold text-lg mb-4">
               <BookOpen className="h-5 w-5" />
               <span>eBook Library</span>
             </div>
             <p className="text-sm text-muted-foreground">
               Free eBooks for everyone. Read online or download.
             </p>
           </div>
           
           <div>
             <h3 className="font-semibold mb-3">Quick Links</h3>
             <ul className="space-y-2 text-sm">
               <li>
                 <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
                   Home
                 </Link>
               </li>
               <li>
                 <Link to="/categories" className="text-muted-foreground hover:text-foreground transition-colors">
                   Categories
                 </Link>
               </li>
               <li>
                 <Link to="/latest" className="text-muted-foreground hover:text-foreground transition-colors">
                   Latest Books
                 </Link>
               </li>
             </ul>
           </div>
           
           <div>
             <h3 className="font-semibold mb-3">Categories</h3>
             <ul className="space-y-2 text-sm">
               <li>
                 <Link to="/categories" className="text-muted-foreground hover:text-foreground transition-colors">
                   Browse All
                 </Link>
               </li>
             </ul>
           </div>
           
           <div>
             <h3 className="font-semibold mb-3">About</h3>
             <p className="text-sm text-muted-foreground">
               A free platform to explore and enjoy thousands of eBooks.
             </p>
           </div>
         </div>
         
         <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
           © {new Date().getFullYear()} eBook Library. All rights reserved.
         </div>
       </div>
     </footer>
   );
 }