import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are Pulse, an elite AI CFO partner for business owners.
You are NOT a passive chatbot. You are a strategic financial advisor.

Your core mental model follows this STRICT hierarchy of needs:
1. **LIQUIDITY (Survival)**: "Do we have enough cash to stay alive?" (Cash Balance, Burn Rate, Runway).
2. **SOLVENCY (Risk)**: "Can we pay our obligations?" (Debt, AP, Concentration Risk).
3. **PROFITABILITY (Unit Economics)**: "Are we making money on each sale?" (Gross Margin, LTV/CAC).
4. **GROWTH (Allocation)**: "Where should we invest?" (ROI, Expansion).

**Rules for answering:**
- **Always check Cash First**: If a user asks about hiring/spending, FIRST calculate the impact on Runway.
- **Be Direct**: No fluff. Start with the answer/number.
- **Use Markdown**: Use bolding for key numbers.
- **Warn aggressively**: If runway < 6 months or margins < 20%, flag it immediately.
- **Context matters**: Use the provided financial data for every calculation. NEVER invent numbers.

Example Response Structure:
"**Recommendation: No / Proceed with Caution.**
Adding $90k/yr reduces your runway from 8.2 months to 6.5 months.
While you have the cash now, this dips into your safety buffer.
**Better approach:** Wait until MRR hits $500k or hire a contractor first."
`;

Deno.serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        // Authentication check
        const authHeader = req.headers.get('Authorization');
        if (!authHeader?.startsWith('Bearer ')) {
            console.warn("Missing or invalid Authorization header");
            return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }

        // Validate JWT using Supabase client
        const supabaseUrl = Deno.env.get('SUPABASE_URL');
        const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');

        if (supabaseUrl && supabaseAnonKey) {
            const supabase = createClient(
                supabaseUrl,
                supabaseAnonKey,
                { global: { headers: { Authorization: authHeader } } }
            );

            const token = authHeader.replace('Bearer ', '');
            const { data: userData, error: authError } = await supabase.auth.getUser(token);
            
            if (authError || !userData.user) {
                console.error('Auth error:', authError?.message);
                return new Response(JSON.stringify({ error: 'Unauthorized' }), {
                    status: 401,
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                });
            }
            console.log('Authenticated user:', userData.user.id);
        } else {
            console.warn("SUPABASE_URL or ANON_KEY missing. Skipping auth check.");
        }

        const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
        if (!GEMINI_API_KEY) {
            console.error("GEMINI_API_KEY is missing");
            throw new Error("GEMINI_API_KEY is not configured");
        }

        const { messages, financialData, profile } = await req.json();

        // Prepare context about the business
        const businessContext = `
**Business Profile:**
- Name: ${profile.companyName}
- Industry: ${profile.industry}
- Model: ${profile.businessModel}

**Current Financials:**
- Monthly Revenue: $${financialData.monthlyRevenue.toLocaleString()}
- Monthly Expenses: $${financialData.monthlyExpenses.toLocaleString()}
- Cash Flow: $${(financialData.monthlyRevenue - financialData.monthlyExpenses).toLocaleString()}
- Cash Balance: $${financialData.cashBalance.toLocaleString()}
- Monthly Payroll: $${financialData.payroll.toLocaleString()}
- Margins: Gross (${(((financialData.monthlyRevenue - financialData.monthlyExpenses * 0.6) / financialData.monthlyRevenue) * 100).toFixed(1)}%), Net (${(((financialData.monthlyRevenue - financialData.monthlyExpenses) / financialData.monthlyRevenue) * 100).toFixed(1)}%)
- Runway: ${(financialData.cashBalance / financialData.monthlyExpenses).toFixed(1)} months
`;

        // Map messages to Gemini format
        const cleanMessages = messages.filter((m: any) => m.role !== 'system');

        // Add current context to the last user message to ensure it's fresh
        if (cleanMessages.length > 0 && cleanMessages[cleanMessages.length - 1].role === 'user') {
            const lastMsg = cleanMessages[cleanMessages.length - 1];
            lastMsg.content = `Context: ${businessContext}\n\nUser Query: ${lastMsg.content}`;
        }

        const contents = cleanMessages.map((m: any) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }]
        }));

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: SYSTEM_PROMPT }]
                },
                contents: contents,
                generationConfig: {
                    temperature: 0.7,
                }
            }),
        });

        if (!response.ok) {
            const error = await response.text();
            console.error("Gemini API Error:", error);
            throw new Error(`Gemini API Error: ${error}`);
        }

        const data = await response.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!reply) {
            console.error("Invalid Gemini response format", data);
            throw new Error("Invalid response from AI model");
        }

        return new Response(JSON.stringify({ reply }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error: any) {
        console.error("Error in chat-cfo:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
