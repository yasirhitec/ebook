 import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
 import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
 
 const corsHeaders = {
   'Access-Control-Allow-Origin': '*',
   'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
 }
 
 serve(async (req) => {
   if (req.method === 'OPTIONS') {
     return new Response('ok', { headers: corsHeaders })
   }
 
   try {
     const supabaseAdmin = createClient(
       Deno.env.get('SUPABASE_URL') ?? '',
       Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
       {
         auth: {
           autoRefreshToken: false,
           persistSession: false
         }
       }
     )
 
     // Check if admin user exists
     const { data: existingUser } = await supabaseAdmin.auth.admin.listUsers()
     const adminEmail = 'yasir801734@gmail.com'
     
     let userId = existingUser?.users.find(u => u.email === adminEmail)?.id
 
     if (!userId) {
       // Create admin user
       const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
         email: adminEmail,
         password: 'admin@123',
         email_confirm: true
       })
 
       if (createError) throw createError
       userId = newUser.user.id
     }
 
     // Check if admin role exists
     const { data: existingRole } = await supabaseAdmin
       .from('user_roles')
       .select('*')
       .eq('user_id', userId)
       .eq('role', 'admin')
       .maybeSingle()
 
     if (!existingRole) {
       // Add admin role
       const { error: roleError } = await supabaseAdmin
         .from('user_roles')
         .insert({ user_id: userId, role: 'admin' })
 
       if (roleError) throw roleError
     }
 
     return new Response(
       JSON.stringify({ 
         success: true, 
         message: 'Admin user setup completed',
         email: adminEmail 
       }),
       { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
     )
   } catch (error) {
     const errorMessage = error instanceof Error ? error.message : 'Unknown error'
     return new Response(
       JSON.stringify({ error: errorMessage }),
       { 
         status: 400,
         headers: { ...corsHeaders, 'Content-Type': 'application/json' }
       }
     )
   }
 })