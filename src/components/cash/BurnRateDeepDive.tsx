import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight, Flame } from 'lucide-react';
import { FinancialData } from '@/types';

interface BurnRateDeepDiveProps {
    data: FinancialData;
}

export function BurnRateDeepDive({ data }: BurnRateDeepDiveProps) {
    // Mock data for top expenses (later this would come from props or API)
    const topExpenses = [
        { name: 'Payroll & Benefits', amount: data.payroll, change: 2.5 },
        { name: 'Cloud Infrastructure', amount: data.monthlyExpenses * 0.15, change: 5.2 },
        { name: 'Marketing Ad Spend', amount: data.monthlyExpenses * 0.12, change: -1.8 },
        { name: 'Office & Admin', amount: data.monthlyExpenses * 0.05, change: 0 },
        { name: 'Software Subscriptions', amount: data.monthlyExpenses * 0.03, change: 8.4 },
    ];

    const burnTrend = 4.2; // Mock trend

    return (
        <Card className="col-span-1">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-orange-500" />
                    Burn Analysis
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Main Burn Rate Stat */}
                <div className="flex items-end justify-between border-b pb-4">
                    <div>
                        <p className="text-sm text-muted-foreground mb-1">Monthly Burn</p>
                        <div className="text-3xl font-bold">${data.monthlyExpenses.toLocaleString()}</div>
                    </div>
                    <div className={`flex items-center gap-1 text-sm font-medium ${burnTrend > 0 ? 'text-red-500' : 'text-green-500'}`}>
                        {burnTrend > 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                        {Math.abs(burnTrend)}% vs last mo
                    </div>
                </div>

                {/* Top Expenses List */}
                <div className="space-y-4">
                    <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Top Drivers</p>
                    {topExpenses.map((expense, i) => (
                        <div key={i} className="flex items-center justify-between">
                            <div>
                                <div className="font-medium">{expense.name}</div>
                                <div className="text-xs text-muted-foreground">
                                    {((expense.amount / data.monthlyExpenses) * 100).toFixed(1)}% of total
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="font-medium">${Math.round(expense.amount).toLocaleString()}</div>
                                {expense.change !== 0 && (
                                    <div className={`text-xs ${expense.change > 0 ? 'text-red-500' : 'text-green-500'}`}>
                                        {expense.change > 0 ? '+' : ''}{expense.change}%
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
