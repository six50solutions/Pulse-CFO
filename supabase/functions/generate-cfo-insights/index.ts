import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Type definitions for request validation
interface KPI {
  name: string;
  value: number;
  unit: string;
  trend: string;
  trendValue: number;
  benchmark: { p25: number; p50: number; p75: number };
  status: string;
}

interface ValidatedRequestBody {
  companyName: string;
  industry: string;
  businessModel: string;
  revenueRange: string;
  employeeCount: string;
  financialData: {
    monthlyRevenue: number;
    monthlyExpenses: number;
    cashBalance: number;
    payroll: number;
  };
  universalKPIs: KPI[];
  industryKPIs: KPI[];
}

// Validate and sanitize request body
function validateAndSanitizeRequest(rawBody: unknown): ValidatedRequestBody {
  if (!rawBody || typeof rawBody !== 'object') {
    throw new Error('Request body must be an object');
  }

  const body = rawBody as Record<string, unknown>;

  // Validate required string fields
  const requiredStrings = ['companyName', 'industry', 'businessModel', 'revenueRange', 'employeeCount'];
  for (const field of requiredStrings) {
    if (typeof body[field] !== 'string' || !body[field]) {
      throw new Error(`Missing or invalid field: ${field}`);
    }
  }

  // Validate financialData
  if (!body.financialData || typeof body.financialData !== 'object') {
    throw new Error('Missing or invalid financialData');
  }

  const fd = body.financialData as Record<string, unknown>;
  const requiredNumbers = ['monthlyRevenue', 'monthlyExpenses', 'cashBalance', 'payroll'];
  for (const field of requiredNumbers) {
    if (typeof fd[field] !== 'number' || isNaN(fd[field] as number)) {
      throw new Error(`Missing or invalid financialData.${field}`);
    }
  }

  // Validate KPI arrays
  if (!Array.isArray(body.universalKPIs)) {
    throw new Error('universalKPIs must be an array');
  }
  if (!Array.isArray(body.industryKPIs)) {
    throw new Error('industryKPIs must be an array');
  }

  return {
    companyName: String(body.companyName),
    industry: String(body.industry),
    businessModel: String(body.businessModel),
    revenueRange: String(body.revenueRange),
    employeeCount: String(body.employeeCount),
    financialData: {
      monthlyRevenue: Number(fd.monthlyRevenue),
      monthlyExpenses: Number(fd.monthlyExpenses),
      cashBalance: Number(fd.cashBalance),
      payroll: Number(fd.payroll),
    },
    universalKPIs: body.universalKPIs as KPI[],
    industryKPIs: body.industryKPIs as KPI[],
  };
}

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


Deno.serve(async (req) => {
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
