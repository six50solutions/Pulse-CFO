-- Create companies table
CREATE TABLE IF NOT EXISTS public.companies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    industry TEXT NOT NULL,
    business_model TEXT NOT NULL,
    revenue_range TEXT,
    employee_count TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create financial_records table
CREATE TABLE IF NOT EXISTS public.financial_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    period_start DATE DEFAULT CURRENT_DATE,
    monthly_revenue NUMERIC DEFAULT 0,
    monthly_expenses NUMERIC DEFAULT 0,
    cash_balance NUMERIC DEFAULT 0,
    payroll NUMERIC DEFAULT 0,
    inventory NUMERIC DEFAULT 0,
    customers INTEGER DEFAULT 0,
    mrr NUMERIC DEFAULT 0,
    churn NUMERIC DEFAULT 0,
    marketing NUMERIC DEFAULT 0,
    software NUMERIC DEFAULT 0,
    cogs NUMERIC DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Policies
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own companies" ON public.companies
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own companies" ON public.companies
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own companies" ON public.companies
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own financial records" ON public.financial_records
    FOR SELECT USING (
        company_id IN (SELECT id FROM public.companies WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can insert their own financial records" ON public.financial_records
    FOR INSERT WITH CHECK (
        company_id IN (SELECT id FROM public.companies WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can update their own financial records" ON public.financial_records
    FOR UPDATE USING (
        company_id IN (SELECT id FROM public.companies WHERE user_id = auth.uid())
    );

CREATE POLICY "Users can delete their own companies" ON public.companies
    FOR DELETE USING (auth.uid() = user_id);
