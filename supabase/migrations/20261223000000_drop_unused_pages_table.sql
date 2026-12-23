-- Remove the unused `pages` table (no frontend route reads from it).
DROP TABLE IF EXISTS public.pages CASCADE;
