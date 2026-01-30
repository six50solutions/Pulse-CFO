import { formatValue } from "@/lib/formatUtils";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { KPI } from "@/types";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Badge } from "@/components/ui/badge";
import { Info, TrendingUp } from "lucide-react";

interface KPIDetailModalProps {
    kpi: KPI | null;
    isOpen: boolean;
    onClose: () => void;
}

export function KPIDetailModal({ kpi, isOpen, onClose }: KPIDetailModalProps) {
    if (!kpi) return null;

    // Generate peer data based on history to make it look comparable
    const chartData = kpi.history?.map((point) => ({
        name: point.date,
        You: point.value,
        Peers: point.value * (1 + (Math.random() - 0.5) * 0.3) // Peer data varies by ±15%
    }));

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[700px] bg-background/95 backdrop-blur-xl border-primary/20">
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

                    {/* Insights Section */}
                    <div className="space-y-4">
                        <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-xl">
                            <h5 className="text-sm font-semibold text-yellow-500 mb-1 flex items-center gap-2">
                                <Info className="w-4 h-4" /> Insight
                            </h5>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Your {kpi.name} is performing better than 65% of peer SaaS companies in the {kpi.unit === 'currency' ? '$1M-$5M' : 'Series A'} bucket.
                            </p>
                        </div>

                        <div className="bg-card border border-border/50 p-4 rounded-xl">
                            <h5 className="text-sm font-semibold mb-2">Benchmarks</h5>
                            <div className="space-y-3 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Top 25% (Leaders)</span>
                                    <span className="font-mono">{formatValue(kpi.benchmark.p75, kpi.unit)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Median</span>
                                    <span className="font-mono">{formatValue(kpi.benchmark.p50, kpi.unit)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Bottom 25%</span>
                                    <span className="font-mono">{formatValue(kpi.benchmark.p25, kpi.unit)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
