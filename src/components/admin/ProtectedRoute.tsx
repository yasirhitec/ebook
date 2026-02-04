 import { useEffect, useState } from "react";
 import { useNavigate } from "react-router-dom";
 import { supabase } from "@/integrations/supabase/client";
 import { Skeleton } from "@/components/ui/skeleton";
 
 export function ProtectedRoute({ children }: { children: React.ReactNode }) {
   const [loading, setLoading] = useState(true);
   const [isAdmin, setIsAdmin] = useState(false);
   const navigate = useNavigate();
 
   useEffect(() => {
     checkAdminAccess();
   }, []);
 
   const checkAdminAccess = async () => {
     try {
       const { data: { user } } = await supabase.auth.getUser();
       
       if (!user) {
         navigate("/admin/login");
         return;
       }
 
       const { data: roleData } = await supabase
         .from("user_roles")
         .select("role")
         .eq("user_id", user.id)
         .eq("role", "admin")
         .maybeSingle();
 
       if (!roleData) {
         navigate("/admin/login");
         return;
       }
 
       setIsAdmin(true);
     } catch (error) {
       navigate("/admin/login");
     } finally {
       setLoading(false);
     }
   };
 
   if (loading) {
     return (
       <div className="flex min-h-screen items-center justify-center">
         <Skeleton className="h-64 w-full max-w-4xl" />
       </div>
     );
   }
 
   if (!isAdmin) {
     return null;
   }
 
   return <>{children}</>;
 }