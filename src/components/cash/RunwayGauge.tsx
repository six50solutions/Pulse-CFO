import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Gauge, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';

interface RunwayGaugeProps {
    months: number;
}

export function RunwayGauge({ months }: RunwayGaugeProps) {
    // Determine color and status
    let color = "text-green-500";
    let status = "Healthy";
    let icon = CheckCircle;
    let bg = "bg-green-500/10";

    if (months < 6) {
        color = "text-yellow-500";
        status = "Caution";
        icon = AlertTriangle;
        bg = "bg-yellow-500/10";
    }
    if (months < 3) {
        color = "text-red-500";
        status = "Critical";
        icon = TrendingDown;
        bg = "bg-red-500/10";
    }

    const Icon = icon;

    // Calculate gauge rotation (0 to 180 degrees based on max 24 months)
    const rotation = Math.min(180, (months / 24) * 180);

    return (
        <Card className="flex flex-col">
            <CardHeader>
                <CardTitle className="flex items-center justify-between">
                    <span>Runway</span>
                    <Gauge className="w-5 h-5 text-muted-foreground" />
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-6">
                <div className="relative w-48 h-24 overflow-hidden mb-4">
                    {/* Gauge Background */}
                    <div className="absolute top-0 left-0 w-full h-full rounded-t-full bg-secondary/30 border-t-[20px] border-secondary" />

                    {/* Gauge Indicator (Simple CSS rotation for now) */}
                    <div
                        className={`absolute top-0 left-0 w-full h-full rounded-t-full border-t-[20px] origin-bottom transition-all duration-1000 ${months < 3 ? 'border-red-500' : months < 6 ? 'border-yellow-500' : 'border-green-500'
                            }`}
                        style={{ transform: `rotate(${rotation - 180}deg)` }}
                    />
                </div>

                <div className="text-center">
                    <div className={`text-4xl font-bold ${color} mb-2`}>
                        {months.toFixed(1)} <span className="text-lg text-muted-foreground font-medium">Months</span>
                    </div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${bg} ${color}`}>
                        <Icon className="w-4 h-4" />
                        {status}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
