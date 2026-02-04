-- Add SEO + long-form content fields for books
ALTER TABLE public.books
  ADD COLUMN IF NOT EXISTS content_md text,
  ADD COLUMN IF NOT EXISTS seo_title text,
  ADD COLUMN IF NOT EXISTS seo_description text,
  ADD COLUMN IF NOT EXISTS external_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS internal_links jsonb NOT NULL DEFAULT '[]'::jsonb;

-- Helpful index for searching by SEO title (optional but cheap)
CREATE INDEX IF NOT EXISTS idx_books_seo_title ON public.books (seo_title);
