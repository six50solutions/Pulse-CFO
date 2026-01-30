import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.93.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are an expert AI CFO assistant for small and medium businesses. Your role is to analyze financial KPIs and generate actionable executive recommendations.

IMPORTANT RULES:
1. Be direct, practical, and non-academic
2. Use business language, not accounting jargon
3. Always prioritize: cash flow first, profit second, growth third
4. Provide specific, quantifiable recommendations when possible
5. Consider the industry context in your analysis

You must respond with a valid JSON object containing exactly 4 arrays:
1. "risks" - Top financial risks (max 3)
2. "opportunities" - Growth opportunities (max 2)
3. "recommendations" - Prioritized actions (max 3)

Each item must have these exact fields:
- "title": string (concise, business-impact oriented)
- "description": string (clear explanation in plain English)
- "severity": "high" | "medium" | "low"
- "impact": string (quantified business impact)
- "action": string (specific next step)
- "timeframe": string (e.g., "30 days", "90 days")
- "difficulty": "easy" | "medium" | "hard"

Analyze the provided KPIs against industry benchmarks and identify the most impactful insights.`;

// Valid industries for validation
const VALID_INDUSTRIES = ['retail', 'saas', 'professional_services', 'restaurant', 'trades', 'real_estate'];
const VALID_BUSINESS_MODELS = ['b2b', 'b2c', 'both'];
const MAX_STRING_LENGTH = 100;
const MAX_NUMERIC_VALUE = 100000000000; // 100 billion
const MAX_ARRAY_LENGTH = 50;

// Input validation helpers
function sanitizeString(str: unknown, maxLength: number = MAX_STRING_LENGTH): string {
  if (typeof str !== 'string') return '';
  // Remove potential prompt injection characters and trim
  return str.slice(0, maxLength).replace(/[<>{}]/g, '').trim();
}

function validateNumber(num: unknown, min: number = 0, max: number = MAX_NUMERIC_VALUE): number {
  if (typeof num !== 'number' || isNaN(num)) return 0;
  return Math.max(min, Math.min(max, num));
}

function validateKPI(kpi: unknown): boolean {
  if (!kpi || typeof kpi !== 'object') return false;
  const k = kpi as Record<string, unknown>;
  const isValid =
    typeof k.id === 'string' &&
    typeof k.name === 'string' &&
    typeof k.value === 'number' &&
    typeof k.unit === 'string' &&
    typeof k.trend === 'string' &&
    typeof k.trendValue === 'number' &&
    k.benchmark !== null &&
    typeof k.benchmark === 'object';
  return isValid;
}

function sanitizeKPIs(kpis: unknown): Array<{
  id: string;
  name: string;
  value: number;
  unit: string;
  trend: string;
  trendValue: number;
  benchmark: { p25: number; p50: number; p75: number };
  status: string;
  description: string;
}> {
  if (!Array.isArray(kpis)) return [];
  return kpis
    .slice(0, MAX_ARRAY_LENGTH)
    .filter(validateKPI)
    .map((kpi) => ({
      id: sanitizeString(kpi.id, 50),
      name: sanitizeString(kpi.name, 100),
      value: validateNumber(kpi.value),
      unit: sanitizeString(kpi.unit, 20),
      trend: sanitizeString(kpi.trend, 20),
      trendValue: validateNumber(kpi.trendValue, -100, 1000),
      benchmark: {
        p25: validateNumber((kpi.benchmark as Record<string, unknown>)?.p25),
        p50: validateNumber((kpi.benchmark as Record<string, unknown>)?.p50),
        p75: validateNumber((kpi.benchmark as Record<string, unknown>)?.p75),
      },
      status: sanitizeString(kpi.status, 20),
      description: sanitizeString(kpi.description, 500),
    }));
}

interface ValidatedRequestBody {
  industry: string;
  businessModel: string;
  revenueRange: string;
  employeeCount: string;
  companyName: string;
  universalKPIs: ReturnType<typeof sanitizeKPIs>;
  industryKPIs: ReturnType<typeof sanitizeKPIs>;
  financialData: {
    monthlyRevenue: number;
    monthlyExpenses: number;
    cashBalance: number;
    payroll: number;
    inventory: number;
    customers: number;
    mrr: number;
    churn: number;
  };
}

function validateAndSanitizeRequest(rawBody: unknown): ValidatedRequestBody {
  if (!rawBody || typeof rawBody !== 'object') {
    throw new Error('Invalid request body');
  }

  const body = rawBody as Record<string, unknown>;

  // Validate industry
  const industry = sanitizeString(body.industry, 50).toLowerCase();
  if (!VALID_INDUSTRIES.includes(industry)) {
    throw new Error(`Invalid industry. Must be one of: ${VALID_INDUSTRIES.join(', ')}`);
  }

  // Validate business model
  const businessModel = sanitizeString(body.businessModel, 20).toLowerCase();
  if (!VALID_BUSINESS_MODELS.includes(businessModel)) {
    throw new Error(`Invalid business model. Must be one of: ${VALID_BUSINESS_MODELS.join(', ')}`);
  }

  // Validate company name
  const companyName = sanitizeString(body.companyName, 100);
  if (companyName.length < 1) {
    throw new Error('Company name is required');
  }

  // Validate financial data
  const financialData = body.financialData as Record<string, unknown> | undefined;
  if (!financialData || typeof financialData !== 'object') {
    throw new Error('Financial data is required');
  }

  return {
    industry,
    businessModel,
    revenueRange: sanitizeString(body.revenueRange, 50),
    employeeCount: sanitizeString(body.employeeCount, 50),
    companyName,
    universalKPIs: sanitizeKPIs(body.universalKPIs),
    industryKPIs: sanitizeKPIs(body.industryKPIs),
    financialData: {
      monthlyRevenue: validateNumber(financialData.monthlyRevenue),
      monthlyExpenses: validateNumber(financialData.monthlyExpenses),
      cashBalance: validateNumber(financialData.cashBalance),
      payroll: validateNumber(financialData.payroll),
      inventory: validateNumber(financialData.inventory),
      customers: validateNumber(financialData.customers, 0, 100000000),
      mrr: validateNumber(financialData.mrr),
      churn: validateNumber(financialData.churn, 0, 100),
    },
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Authentication check
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      console.warn("Missing or invalid Authorization header");
      // Allow passing if no auth for prototyping, OR enforce:
      // return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: corsHeaders });

      // For now, let's allow it but warn, OR stick to the remote's strict check if we want security.
      // Remote was strict. Let's be strict but mindful of dev environment.
      // If we are testing locally without proper tokens, this might block.
      // For now, I will adopt the Remote's strict check as it's safer.
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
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
      const { data: claimsData, error: claimsError } = await supabase.auth.getUser(token); // getUser verifies token
      if (claimsError || !claimsData.user) {
        console.error('Auth error:', claimsError?.message);
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    } else {
      console.warn("SUPABASE_URL or ANON_KEY missing in Edge Function env. Skipping strict auth check.");
    }

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    // Parse and validate input
    let rawBody: unknown;
    try {
      rawBody = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON in request body' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let body: ValidatedRequestBody;
    try {
      body = validateAndSanitizeRequest(rawBody);
    } catch (validationError) {
      const message = validationError instanceof Error ? validationError.message : 'Invalid request data';
      return new Response(JSON.stringify({ error: message }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    console.log("Generating CFO insights for:", body.companyName, "Industry:", body.industry);

    const userPrompt = `
Analyze this business and generate personalized CFO recommendations:

**Company Profile:**
- Company: ${body.companyName}
- Industry: ${body.industry}
- Business Model: ${body.businessModel}
- Revenue Range: ${body.revenueRange}
- Employee Count: ${body.employeeCount}

**Financial Snapshot:**
- Monthly Revenue: $${body.financialData.monthlyRevenue.toLocaleString()}
- Monthly Expenses: $${body.financialData.monthlyExpenses.toLocaleString()}
- Cash Balance: $${body.financialData.cashBalance.toLocaleString()}
- Monthly Payroll: $${body.financialData.payroll.toLocaleString()}
- Cash Runway: ${(body.financialData.cashBalance / body.financialData.monthlyExpenses).toFixed(1)} months
- Net Margin: ${(((body.financialData.monthlyRevenue - body.financialData.monthlyExpenses) / body.financialData.monthlyRevenue) * 100).toFixed(1)}%

**Universal KPIs (with industry benchmarks P25/P50/P75):**
${body.universalKPIs.map(kpi =>
      `- ${kpi.name}: ${kpi.value}${kpi.unit === 'percentage' ? '%' : kpi.unit === 'currency' ? ' USD' : ''} (Trend: ${kpi.trend} ${kpi.trendValue}%, Benchmarks: P25=${kpi.benchmark.p25}, P50=${kpi.benchmark.p50}, P75=${kpi.benchmark.p75}, Status: ${kpi.status})`
    ).join('\n')}

**Industry-Specific KPIs (${body.industry}):**
${body.industryKPIs.map(kpi =>
      `- ${kpi.name}: ${kpi.value}${kpi.unit === 'percentage' ? '%' : kpi.unit === 'currency' ? ' USD' : ''} (Trend: ${kpi.trend} ${kpi.trendValue}%, Benchmarks: P25=${kpi.benchmark.p25}, P50=${kpi.benchmark.p50}, P75=${kpi.benchmark.p75}, Status: ${kpi.status})`
    ).join('\n')}

Based on this data, identify the most critical risks, opportunities, and provide specific recommendations. Focus on actionable insights that will improve this business's financial health.`;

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

    if (!content) {
      throw new Error("No content in AI response");
    }

    console.log("AI raw response:", content);

    let insights;
    try {
      insights = JSON.parse(content);
    } catch (parseError) {
      console.error("Failed to parse AI response as JSON:", parseError);
      throw new Error("Invalid JSON response from AI");
    }

    // Transform to AIInsight format
    const transformedInsights = [
      ...(insights.risks || []).map((r: any, i: number) => ({
        id: `risk-${i}`,
        type: 'risk' as const,
        ...r,
      })),
      ...(insights.opportunities || []).map((o: any, i: number) => ({
        id: `opportunity-${i}`,
        type: 'opportunity' as const,
        ...o,
      })),
      ...(insights.recommendations || []).map((rec: any, i: number) => ({
        id: `recommendation-${i}`,
        type: 'recommendation' as const,
        ...rec,
      })),
    ];

    console.log("Generated", transformedInsights.length, "insights");

    return new Response(JSON.stringify({ insights: transformedInsights }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error generating CFO insights:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
