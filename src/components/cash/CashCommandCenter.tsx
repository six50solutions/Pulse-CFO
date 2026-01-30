import { Banknote, TrendingUp, CalendarClock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { FinancialData, BusinessProfile } from '@/types';
import { CashFlowChart } from './CashFlowChart';
import { RunwayGauge } from './RunwayGauge';
import { BurnRateDeepDive } from './BurnRateDeepDive';

interface CashCommandCenterProps {
    financialData: FinancialData;
    profile: BusinessProfile;
}

export function CashCommandCenter({ financialData }: CashCommandCenterProps) {
    // Mock history data generation (should be moved to mockData or API)
    const generateHistory = () => {
        return Array.from({ length: 6 }, (_, i) => {
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
            return {
                month: monthNames[i],
                income: financialData.monthlyRevenue * (1 + (Math.random() - 0.5) * 0.1),
                expenses: financialData.monthlyExpenses * (1 + (Math.random() - 0.5) * 0.1),
                cashBalance: financialData.cashBalance - (financialData.monthlyExpenses * i), // Simple drawdown logic for visualization
            };
        });
    };

    const history = generateHistory();
    const runwayMonths = financialData.cashBalance / financialData.monthlyExpenses;

    return (
        <div className="space-y-6">
            {/* Top Value Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-primary/5 border-primary/20">
                    <CardContent className="p-6 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Cash on Hand</p>
                            <div className="text-3xl font-bold text-primary">${financialData.cashBalance.toLocaleString()}</div>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                            <Banknote className="w-6 h-6 text-primary" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Net Flow (Mo)</p>
                            <div className={`text-3xl font-bold ${financialData.monthlyRevenue - financialData.monthlyExpenses > 0 ? 'text-green-500' : 'text-red-500'}`}>
                                {financialData.monthlyRevenue - financialData.monthlyExpenses > 0 ? '+' : ''}
                                ${(financialData.monthlyRevenue - financialData.monthlyExpenses).toLocaleString()}
                            </div>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                            <TrendingUp className="w-6 h-6 text-muted-foreground" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-1">Runway Date</p>
                            <div className="text-3xl font-bold text-foreground">
                                {(() => {
                                    const d = new Date();
                                    d.setMonth(d.getMonth() + runwayMonths);
                                    return d.toLocaleDateString('default', { month: 'short', year: 'numeric' });
                                })()}
                            </div>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                            <CalendarClock className="w-6 h-6 text-muted-foreground" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <CashFlowChart history={history} />
                <div className="space-y-6">
                    <RunwayGauge months={runwayMonths} />
                    <BurnRateDeepDive data={financialData} />
                </div>
            </div>
        </div>
    );
}
