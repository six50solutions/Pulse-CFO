import { formatValue } from "@/lib/formatUtils";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { KPI, FinancialData } from "@/types";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Badge } from "@/components/ui/badge";
import { Info, TrendingUp, Edit3 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface KPIDetailModalProps {
    kpi: KPI | null;
    isOpen: boolean;
    onClose: () => void;
    financialData: FinancialData;
    onUpdate: (updates: Partial<FinancialData>) => void;
}

const driverMap: Record<string, { label: string; key: keyof FinancialData; unit?: string }[]> = {
    'revenue_per_emp': [
        { label: 'Monthly Revenue', key: 'monthlyRevenue', unit: 'currency' },
        { label: 'Employee Count', key: 'employees', unit: 'number' }
    ],
    'runway': [
        { label: 'Cash Balance', key: 'cashBalance', unit: 'currency' },
        { label: 'Monthly Expenses', key: 'monthlyExpenses', unit: 'currency' }
    ],
    'net_margin': [
        { label: 'Monthly Revenue', key: 'monthlyRevenue', unit: 'currency' },
        { label: 'Monthly Expenses', key: 'monthlyExpenses', unit: 'currency' }
    ],
    'burn_rate': [
        { label: 'Monthly Expenses', key: 'monthlyExpenses', unit: 'currency' }
    ],
    'cac': [
        { label: 'Marketing Spend', key: 'marketing', unit: 'currency' },
        { label: 'Total Customers', key: 'customers', unit: 'number' }
    ],
    'ltv': [
        { label: 'Monthly Revenue', key: 'monthlyRevenue', unit: 'currency' },
        { label: 'Total Customers', key: 'customers', unit: 'number' },
        { label: 'Churn Rate', key: 'churn', unit: 'percentage' }
    ],
    'churn': [
        { label: 'Churn Rate', key: 'churn', unit: 'percentage' }
    ],
    'avg_cover': [
        { label: 'Monthly Revenue', key: 'monthlyRevenue', unit: 'currency' },
        { label: 'Total Customers', key: 'customers', unit: 'number' }
    ],
    'labor_cost': [
        { label: 'Payroll', key: 'payroll', unit: 'currency' },
        { label: 'Monthly Revenue', key: 'monthlyRevenue', unit: 'currency' }
    ],
    'avg_project': [
        { label: 'Monthly Revenue', key: 'monthlyRevenue', unit: 'currency' },
        { label: 'Total Customers', key: 'customers', unit: 'number' }
    ]
};

export function KPIDetailModal({ kpi, isOpen, onClose, financialData, onUpdate }: KPIDetailModalProps) {
    if (!kpi) return null;

    const [isEditing, setIsEditing] = useState(false);
    const [editValues, setEditValues] = useState<Partial<FinancialData>>({});

    // define benchmarks
    const industryBenchmarks: Record<string, number> = {
        'net_margin': 50, // Updated to 50% per user request for Prof Services example
        'runway': 18,
        'burn_rate': 5000, // Arbitrary low burn
        'revenue_per_emp': 12500, // Monthly
        'churn': 2,
    };

    const benchmarkValue = industryBenchmarks[kpi.id] !== undefined ? industryBenchmarks[kpi.id] : (kpi.value * 0.9);

    const chartData = kpi.history?.map((point, i) => {
        // Benchmark line with slight organic variance
        const variance = (benchmarkValue * 0.05) * Math.sin(i);
        return {
            name: point.date,
            You: point.value,
            Peers: benchmarkValue + variance
        };
    });

    const drivers = driverMap[kpi.id] || [];

    const handleEditStart = () => {
        const initialEdits: Partial<FinancialData> = {};
        drivers.forEach(d => {
            initialEdits[d.key] = financialData[d.key];
        });
        setEditValues(initialEdits);
        setIsEditing(true);
    };

    const handleSave = () => {
        onUpdate(editValues);
        setIsEditing(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[700px] bg-background/95 backdrop-blur-xl border-primary/20 max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                            {kpi.unit === 'currency' ? 'Financial Health' : 'Efficiency Metric'}
                        </Badge>
                    </div>
                    <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                        {kpi.name}
                        <span className={kpi.status === 'success' ? 'text-green-500' : kpi.status === 'warning' ? 'text-yellow-500' : 'text-red-500'}>
                            •
                        </span>
                    </DialogTitle>
                    <DialogDescription className="text-base text-muted-foreground mt-2">
                        {kpi.definition}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    {/* Chart Section */}
                    <div className="md:col-span-2 h-[300px] w-full bg-card/50 rounded-xl p-4 border border-border/50">
                        <h4 className="text-sm font-medium mb-4 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-primary" />
                            Performance vs Peers (Last 12 Months)
                        </h4>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                                    itemStyle={{ fontSize: '12px' }}
                                    formatter={(value: number) => [formatValue(value, kpi.unit), '']}
                                    labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
                                />
                                <Line name="You" type="monotone" dataKey="You" stroke="hsl(var(--primary))" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                                <Line name="Peer Average" type="monotone" dataKey="Peers" stroke="hsl(var(--muted-foreground))" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-6 mt-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-primary" /> You
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-muted-foreground opacity-50" /> Peer Average
                            </div>
                        </div>
                    </div>

                    {/* Insights & Drivers Section */}
                    <div className="space-y-4">
                        {drivers.length > 0 && (
                            <div className="bg-card border border-border/50 p-4 rounded-xl">
                                <div className="flex justify-between items-center mb-3">
                                    <h5 className="text-sm font-semibold flex items-center gap-2">
                                        <Edit3 className="w-4 h-4" /> Driving Factors
                                    </h5>
                                    {!isEditing && (
                                        <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={handleEditStart}>Edit</Button>
                                    )}
                                </div>

                                <div className="space-y-3">
                                    {drivers.map((driver) => (
                                        <div key={driver.key} className="space-y-1">
                                            <Label className="text-xs text-muted-foreground">{driver.label}</Label>
                                            {isEditing ? (
                                                <Input
                                                    type="number"
                                                    value={editValues[driver.key] || ''}
                                                    onChange={(e) => setEditValues({ ...editValues, [driver.key]: parseFloat(e.target.value) || 0 })}
                                                    className="h-8 text-sm"
                                                />
                                            ) : (
                                                <div className="font-mono text-sm font-medium">
                                                    {formatValue(financialData[driver.key] as number, driver.unit === 'currency' ? 'currency' : driver.unit === 'percentage' ? 'percentage' : 'number')}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {isEditing && (
                                        <div className="flex gap-2 pt-2">
                                            <Button size="sm" className="w-full h-8" onClick={handleSave}>Save</Button>
                                            <Button size="sm" variant="ghost" className="w-full h-8" onClick={() => setIsEditing(false)}>Cancel</Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-xl">
                            <h5 className="text-sm font-semibold text-yellow-500 mb-1 flex items-center gap-2">
                                <Info className="w-4 h-4" /> Insight
                            </h5>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                {(() => {
                                    // metric direction: true = higher is better, false = lower is better
                                    const higherIsBetterMap: Record<string, boolean> = {
                                        'net_margin': true,
                                        'runway': true,
                                        'burn_rate': false,
                                        'revenue_per_emp': true,
                                        'cac': false,
                                        'ltv': true,
                                        'churn': false,
                                        // defaults to true if missing
                                    };

                                    const higherIsBetter = higherIsBetterMap[kpi.id] !== undefined ? higherIsBetterMap[kpi.id] : true;
                                    const isBetter = higherIsBetter ? (kpi.value >= benchmarkValue) : (kpi.value <= benchmarkValue);

                                    // Calculate variance percentage
                                    const diff = Math.abs((kpi.value - benchmarkValue) / benchmarkValue * 100);
                                    const diffStr = diff.toFixed(1) + '%';

                                    if (isBetter) {
                                        return `Your ${kpi.name} is performing strongly, ${diffStr} better than the benchmark. You are in a good position relative to peers.`;
                                    } else {
                                        // Check if it's close (within 10%)
                                        if (diff < 10) {
                                            return `Your ${kpi.name} is close to the benchmark (${diffStr} variance). Consider optimizing your key drivers to surpass the industry average.`;
                                        } else {
                                            return `Your ${kpi.name} is lagging behind the industry benchmark by ${diffStr}. Requires attention to improve efficiency and standing.`;
                                        }
                                    }
                                })()}
                            </p>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
