import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
 import Categories from "./pages/Categories";
 import Latest from "./pages/Latest";
 import Search from "./pages/Search";
 import BookDetail from "./pages/BookDetail";
 import ReadBook from "./pages/ReadBook";
 import Mcqs from "./pages/Mcqs";
 import QuizPlay from "./pages/QuizPlay";
 import AdminLogin from "./pages/admin/Login";
 import AdminDashboard from "./pages/admin/Dashboard";
 import AdminCategories from "./pages/admin/Categories";
 import AdminSubcategories from "./pages/admin/Subcategories";
 import AdminBooks from "./pages/admin/Books";
  import AdminMcqs from "./pages/admin/Mcqs";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
           <Route path="/categories" element={<Categories />} />
           <Route path="/latest" element={<Latest />} />
           <Route path="/search" element={<Search />} />
           <Route path="/book/:id" element={<BookDetail />} />
           <Route path="/read/:id" element={<ReadBook />} />
            <Route path="/mcqs" element={<Mcqs />} />
            <Route path="/quiz/:id" element={<QuizPlay />} />
           <Route path="/admin/login" element={<AdminLogin />} />
           <Route path="/admin" element={<AdminDashboard />} />
           <Route path="/admin/categories" element={<AdminCategories />} />
           <Route path="/admin/subcategories" element={<AdminSubcategories />} />
           <Route path="/admin/books" element={<AdminBooks />} />
            <Route path="/admin/mcqs" element={<AdminMcqs />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
