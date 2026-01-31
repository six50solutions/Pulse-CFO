import { FinancialData, ReadinessScore } from '@/types';

export const calculateHealthScores = (data: FinancialData, previousData?: FinancialData): ReadinessScore[] => {
    // 1. Financial Health Calculation
    // Factors: Runway (40%), Net Margin (30%), Revenue Growth (30%)

    const runway = data.monthlyExpenses > 0 ? data.cashBalance / data.monthlyExpenses : 0;
    const netMargin = data.monthlyRevenue > 0
        ? ((data.monthlyRevenue - data.monthlyExpenses) / data.monthlyRevenue) * 100
        : 0;

    // Normalize scores to 0-100 scale
    // Runway: 18mo = 100, 6mo = 0
    const runwayScore = Math.min(100, Math.max(0, (runway - 6) * (100 / 12)));

    // Margin: 20% = 100, 0% = 50, -20% = 0
    const marginScore = Math.min(100, Math.max(0, 50 + (netMargin * 2.5)));

    // Growth: 10% MOM = 100, 0% = 50, -10% = 0
    let growthScore = 50; // Default stable
    if (previousData && previousData.monthlyRevenue > 0) {
        const growth = ((data.monthlyRevenue - previousData.monthlyRevenue) / previousData.monthlyRevenue) * 100;
        growthScore = Math.min(100, Math.max(0, 50 + (growth * 2.5)));
    }

    const finHealthScore = Math.round((runwayScore * 0.4) + (marginScore * 0.3) + (growthScore * 0.3));

    // 2. Operational Efficiency
    const payrollRatio = data.payroll > 0 ? data.monthlyRevenue / data.payroll : 0;
    const efficiencyScore = Math.min(100, Math.max(0, (payrollRatio - 1) * 25));

    // 3. Data Integrity (Completeness Check)
    const requiredFields = ['monthlyRevenue', 'monthlyExpenses', 'cashBalance', 'payroll'];
    const filledFields = requiredFields.filter(f => (data as any)[f] !== undefined && (data as any)[f] !== 0).length;
    let integrityScore = (filledFields / requiredFields.length) * 100;

    // Check if optional fields are present for bonus
    if (data.marketing > 0) integrityScore = Math.min(100, integrityScore + 5);
    if (data.software > 0) integrityScore = Math.min(100, integrityScore + 5);

    return [
        {
            name: 'Financial Health',
            score: finHealthScore,
            factors: [
                { name: 'Cash Runway', value: Math.round(runwayScore), weight: 0.4 },
                { name: 'Profit Margin', value: Math.round(marginScore), weight: 0.3 },
                { name: 'Revenue Growth', value: Math.round(growthScore), weight: 0.3 }
            ],
            recommendation: runway < 6
                ? 'Critical: Extend runway immediately by cutting non-essential burn.'
                : netMargin < 10
                    ? 'Focus on improving margins. Review COGS and pricing.'
                    : 'Financial health is strong. Invest in growth.'
        },
        {
            name: 'Data Integrity',
            score: Math.round(integrityScore),
            factors: [
                { name: 'Field Completeness', value: Math.round(integrityScore), weight: 1.0 }
            ],
            recommendation: integrityScore < 100 ? 'Missing some key financial data fields.' : 'Data appears complete.'
        },
        {
            name: 'Operational Efficiency',
            score: Math.round(efficiencyScore),
            factors: [
                { name: 'Payroll Return', value: Math.round(efficiencyScore), weight: 1.0 }
            ],
            recommendation: efficiencyScore < 60
                ? 'Revenue per employee is low. Review hiring plan vs output.'
                : 'Team efficiency is healthy.'
        }
    ];
};
