import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FinancialData } from '@/types';
import { TrendingUp, Calendar, ArrowRight } from 'lucide-react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from 'recharts';

interface ForecastViewProps {
    baseData: FinancialData;
}

export function ForecastView({ baseData }: ForecastViewProps) {
    const [forecastMonths, setForecastMonths] = useState(12); // Default 1 year
    const [revenueGrowth, setRevenueGrowth] = useState(5); // 5% monthly? Or YoY? Usually MoM for startups
    const [expenseGrowth, setExpenseGrowth] = useState(2); // 2% monthly

    const forecastData = useMemo(() => {
        // Generate historical data (mocked from baseData for "Actuals")
        const historyLength = 12;
        const history = Array.from({ length: historyLength }, (_, i) => {
            const date = new Date();
            date.setMonth(date.getMonth() - (historyLength - 1 - i));
            return {
                month: date.toLocaleString('default', { month: 'short', year: '2-digit' }),
                revenue: baseData.monthlyRevenue * (0.8 + (i * 0.02)), // Simulate some history
                expenses: baseData.monthlyExpenses * (0.9 + (i * 0.01)),
                cash: baseData.cashBalance * (1 - (i * 0.05)), // Simulate decreasing cash if burn
                type: 'Actual'
            };
        }).map(d => ({ ...d, netIncome: d.revenue - d.expenses }));

        // Generate Forecast
        let lastRevenue = history[history.length - 1].revenue;
        let lastExpenses = history[history.length - 1].expenses;
        let lastCash = baseData.cashBalance; // Start forecast cash from current actual balance

        const forecast = Array.from({ length: forecastMonths }, (_, i) => {
            const date = new Date();
            date.setMonth(date.getMonth() + i + 1);

            lastRevenue = lastRevenue * (1 + (revenueGrowth / 100)); // MoM growth
            lastExpenses = lastExpenses * (1 + (expenseGrowth / 100));
            const margins = lastRevenue - lastExpenses;
            lastCash = lastCash + margins;

            return {
                month: date.toLocaleString('default', { month: 'short', year: '2-digit' }),
                revenue: lastRevenue,
                expenses: lastExpenses,
                cash: lastCash,
                netIncome: margins,
                type: 'Forecast'
            };
        });

        return [...history, ...forecast];
    }, [baseData, forecastMonths, revenueGrowth, expenseGrowth]);

    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            const type = payload[0].payload.type;
            return (
                <div className="bg-background/95 backdrop-blur-sm p-4 rounded-xl border border-border shadow-2xl">
                    <p className="font-semibold mb-2 flex items-center justify-between">
                        {label}
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${type === 'Forecast' ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground'}`}>
                            {type}
                        </span>
                    </p>
                    <div className="space-y-1 text-xs">
                        {payload.map((entry: any) => (
                            <div key={entry.name} className="flex justify-between gap-4">
                                <span style={{ color: entry.color }}>{entry.name}:</span>
                                <span className="font-mono font-medium">
                                    {entry.value < 1000
                                        ? `$${entry.value.toFixed(0)}`
                                        : `$${(entry.value / 1000).toFixed(1)}k`}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="space-y-6 animate-slide-up">
            <div className="flex flex-col md:flex-row gap-6">
                {/* Controls */}
                <Card className="p-6 md:w-1/3 space-y-6">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <TrendingUp className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-semibold">Forecast Drivers</h3>
                            <p className="text-xs text-muted-foreground">Adjust growth assumptions</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Projection Period</Label>
                            <div className="flex gap-2">
                                {[12, 36, 60].map(m => (
                                    <Button
                                        key={m}
                                        variant={forecastMonths === m ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setForecastMonths(m)}
                                        className="flex-1"
                                    >
                                        {m / 12} Yrs
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <Label>Revenue Growth (MoM)</Label>
                                <span className="text-xs font-mono text-primary">{revenueGrowth}%</span>
                            </div>
                            <Input
                                type="range"
                                min="-5"
                                max="20"
                                step="0.5"
                                value={revenueGrowth}
                                onChange={(e) => setRevenueGrowth(parseFloat(e.target.value))}
                            />
                            <p className="text-[10px] text-muted-foreground text-right">Compounding monthly</p>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <Label>Expense Growth (MoM)</Label>
                                <span className="text-xs font-mono text-destructive">{expenseGrowth}%</span>
                            </div>
                            <Input
                                type="range"
                                min="-5"
                                max="20"
                                step="0.5"
                                value={expenseGrowth}
                                onChange={(e) => setExpenseGrowth(parseFloat(e.target.value))}
                            />
                        </div>

                        <div className="pt-4 border-t">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">Est. Ending Cash:</span>
                                <span className={`font-mono font-bold ${forecastData[forecastData.length - 1].cash < 0 ? 'text-destructive' : 'text-success'}`}>
                                    ${(forecastData[forecastData.length - 1].cash / 1000).toFixed(0)}k
                                </span>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Chart */}
                <Card className="p-6 md:w-2/3 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            Financial Projection ({forecastMonths} Months)
                        </h3>
                        <div className="flex items-center gap-2 text-xs">
                            <div className="flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-primary/20" /> Actuals
                            </div>
                            <ArrowRight className="w-3 h-3 text-muted-foreground" />
                            <div className="flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-primary" /> Forecast
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 min-h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={forecastData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#6b7280' }}
                                    minTickGap={30}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 10, fill: '#6b7280' }}
                                    tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend />
                                <Area
                                    type="monotone"
                                    dataKey="revenue"
                                    name="Revenue"
                                    stroke="#3b82f6"
                                    fillOpacity={1}
                                    fill="url(#colorRev)"
                                    strokeWidth={2}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="expenses"
                                    name="Expenses"
                                    stroke="#ef4444"
                                    fillOpacity={0}
                                    strokeWidth={2}
                                    strokeDasharray="4 4"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="cash"
                                    name="Cash Balance"
                                    stroke="#10b981"
                                    fill="url(#colorCash)"
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>
        </div>
    );
}
