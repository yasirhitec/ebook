-- Add image_url fields for category/subcategory thumbnails (store URLs only)
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS image_url text;

ALTER TABLE public.subcategories
  ADD COLUMN IF NOT EXISTS image_url text;

-- Optional: basic length guard (keep it permissive; validate in app)
-- Note: CHECK must be immutable; length() is immutable so it's OK.
ALTER TABLE public.categories
  DROP CONSTRAINT IF EXISTS categories_image_url_len;
ALTER TABLE public.categories
  ADD CONSTRAINT categories_image_url_len CHECK (image_url IS NULL OR length(image_url) <= 2048);

ALTER TABLE public.subcategories
  DROP CONSTRAINT IF EXISTS subcategories_image_url_len;
ALTER TABLE public.subcategories
  ADD CONSTRAINT subcategories_image_url_len CHECK (image_url IS NULL OR length(image_url) <= 2048);
