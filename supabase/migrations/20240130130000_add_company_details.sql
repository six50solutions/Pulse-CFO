-- Add address and ein columns to companies table
ALTER TABLE public.companies 
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS ein TEXT;
