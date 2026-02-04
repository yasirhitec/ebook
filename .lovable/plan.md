
## Goal
Build an attractive, fully free/public eBook website where visitors can **browse by category**, **open a book to read online**, or **download**, plus a separate **Admin Panel** to manage categories/subcategories/books (add/edit/delete).  

You requested an admin login with:
- Email: **yasir801734@gmail.com**
- Password: **admin@123**

## Important security note (must-do)
We will **not** hardcode admin email/password in frontend code (unsafe). Instead we will:
- Use **Lovable Cloud (Supabase Auth)** for secure login
- Create that admin user in Auth and assign an **admin role** in a separate `user_roles` table (secure pattern)

---

## Phase 1 — App structure & UI (good-looking, clickable)
1. **Global layout**
   - Clean **Header** with logo/title, navigation (Home, Categories, Latest, Search).
   - **Footer** with quick links, categories, and “About”.
   - Modern shadcn/ui styling + responsive layout (mobile friendly).

2. **Public pages**
   - **Home page**: hero section + featured categories + latest books carousel/grid.
   - **Categories page**: category cards → subcategory list → books grid.
   - **Book Details page**:
     - Cover image (or fallback)
     - Title, author, category/subcategory, description
     - Buttons: **Read Online** and **Download**
   - **Search**: keyword search (title/author/category), with sorting (latest/popular).

---

## Phase 2 — Backend (Lovable Cloud) + database model
We’ll enable **Lovable Cloud** and create tables:

1. **categories**
   - id, name, slug, created_at

2. **subcategories**
   - id, category_id, name, slug, created_at

3. **books**
   - id
   - title, author (optional)
   - description
   - category_id, subcategory_id
   - file_type: `pdf` | `epub`
   - source_url (external link)
   - cover_url (optional)
   - created_at, updated_at

4. **roles system (security best practice)**
   - Enum: `app_role` = admin/moderator/user
   - `user_roles` table (user_id + role)
   - `has_role()` security definer function for policies  
   (Roles will **NOT** be stored in profiles/users table.)

---

## Phase 3 — Authentication & Admin separation
1. **Admin Login Page** (`/admin/login`)
   - Email + password login via Supabase Auth.

2. **Admin-only routes** (`/admin/*`)
   - Protected routes that only allow users with `admin` role.

3. **Create the initial admin**
   - Create Auth user: `yasir801734@gmail.com`
   - Set password: `admin@123`
   - Insert admin role into `user_roles`
   - (We can also add an “Admin settings” screen to change password later.)

---

## Phase 4 — Admin Panel features (CRUD)
Admin dashboard with sidebar navigation:

1. **Categories**
   - Add / edit / delete category
2. **Subcategories**
   - Add / edit / delete subcategory (linked to category)
3. **Books**
   - Add book:
     - Title, description, type (PDF/EPUB)
     - Select category + subcategory
     - Paste **external book URL**
     - Optional cover image URL
   - Edit / delete book
   - Table view with filters (category/subcategory/type)

---

## Phase 5 — Reading & Download experience (PDF + EPUB)
Because your books are **external links**:

1. **Read Online**
   - **PDF**: open embedded PDF viewer page (iframe/object) when the link supports it; otherwise open in new tab with a clear message.
   - **EPUB**: use an in-app EPUB reader (e.g., epub.js). If the external link blocks access (CORS), fallback to opening the link in a new tab.

2. **Download**
   - Download button points to the external file URL (or opens it if direct download isn’t permitted by the host).

---

## Phase 6 — Cover image behavior (your “auto first page” request)
You asked: “If I don’t upload a front image, take the 1st page as cover.”

With **external Google/drive links**, auto-generating a thumbnail is not always possible due to permissions/CORS. So we’ll implement a best-effort fallback:

1. If **cover_url provided** → use it.
2. Else if file is **PDF and accessible for in-browser rendering** → attempt to generate a thumbnail in the browser (client-side) and cache it (optional).
3. Else → show a high-quality default placeholder cover (with title text overlay).

(If you later switch to uploading PDFs into Storage, we can make this “first-page cover” much more reliable.)

---

## Phase 7 — Demo content (some demo books + demo data)
We will add:
- A few demo categories + subcategories
- A small set of demo books (PDF/EPUB) with public URLs
- Nice placeholders where cover cannot be fetched

---

## Phase 8 — Polish & usability
- Toast notifications on admin actions (saved/deleted)
- Confirm dialogs on delete
- Loading skeletons for grids
- SEO basics (page titles, meta)
- NotFound page improvements

---

## Deliverables (what you will see working)
- A beautiful public eBook site (browse/read/download) with **no user login needed**
- A separate admin area to manage everything
- Secure admin authentication (email/password) + role-based access control
- Demo data pre-filled so it doesn’t look empty
