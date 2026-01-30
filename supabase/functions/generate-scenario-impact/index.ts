import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are an expert AI CFO assistant. Your role is to analyze financial scenarios and simple, plain English explanations of the impact.

IMPORTANT RULES:
1. Be direct, practical, and non-academic.
2. Use business language, not accounting jargon.
3. Focus on the bottom line: Cash Flow, Runway, and Profit Margin.
4. Keep the response concise (max 2-3 sentences).
5. Highlight if the change is Positive, Negative, or Neutral/Mixed.

Output a JSON object with:
- "status": "positive" | "negative" | "neutral" | "warning"
- "title": Short title (e.g., "Cash Flow Risk", "Healthy Growth")
- "explanation": The plain English explanation.
`;

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
        if (!GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is not configured");
        }

        const { scenario, impact, baseData } = await req.json();

        const userPrompt = `
Analyze this scenario change:

**Changes Made:**
- Revenue Change: ${scenario.revenueChange > 0 ? '+' : ''}${scenario.revenueChange}%
- New Hires: +${scenario.headcountChange}
- Price Adjustment: ${scenario.pricingChange > 0 ? '+' : ''}${scenario.pricingChange}%
- Marketing Spend: ${scenario.marketingSpendChange > 0 ? '+' : ''}${scenario.marketingSpendChange}%

**Projected Impact:**
- Monthly Cash Flow: $${Math.round(impact.cashFlow.before).toLocaleString()} -> $${Math.round(impact.cashFlow.after).toLocaleString()}
- Cash Runway: ${impact.runway.before.toFixed(1)} months -> ${impact.runway.after.toFixed(1)} months
- Net Margin: ${impact.margin.before.toFixed(1)}% -> ${impact.margin.after.toFixed(1)}%

Explain what this means for the business health.
`;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: SYSTEM_PROMPT }]
                },
                contents: [{
                    role: "user",
                    parts: [{ text: userPrompt }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    response_mime_type: "application/json"
                }
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Gemini API error:", response.status, errorText);
            throw new Error(`Gemini API Error: ${response.status}`);
        }

        const aiResponse = await response.json();
        const content = aiResponse.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!content) throw new Error("No content in AI response");

        const result = JSON.parse(content);

        return new Response(JSON.stringify(result), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    } catch (error) {
        console.error("Error:", error);
        return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
