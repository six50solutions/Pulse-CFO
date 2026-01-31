import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart, Shield, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Six50Logo } from "@/components/Six50Logo";

export default function Landing() {
    const navigate = useNavigate();
    const { session, signOut } = useAuth();

    const handleSignOut = async () => {
        await signOut();
    };

    return (
        <div className="min-h-screen bg-background text-foreground overflow-hidden selection:bg-primary/20">
            {/* Background Gradients */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-0 -left-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 -right-1/4 w-1/2 h-1/2 bg-blue-500/10 rounded-full blur-[120px]" />
            </div>

            <nav className="container mx-auto px-6 h-64 flex items-center justify-between">
                <div className="flex flex-col items-center gap-1">
                    <img src="/pulse-icon-only.png" alt="Pulse CFO" className="h-24 w-auto object-contain" />
                    <div className="flex items-center gap-2 -mt-4">
                        <span className="text-4xl font-bold text-sky-500 tracking-tight">Pulse</span>
                        <span className="text-4xl font-bold text-green-500 tracking-tight">CFO</span>
                    </div>
                    <div className="flex items-center gap-1.5 opacity-70 mt-1">
                        <span className="text-[11px] font-medium text-foreground/60">A</span>
                        <Six50Logo className="h-4 w-auto" />
                        <span className="text-[11px] font-medium text-foreground/60">company</span>
                    </div>
                </div>
                {session ? (
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" onClick={() => navigate('/dashboard')}>My Companies</Button>
                        <Button variant="ghost" onClick={handleSignOut}>Sign Out</Button>
                    </div>
                ) : (
                    <Button variant="ghost" onClick={() => navigate('/login')}>Log In</Button>
                )}
            </nav>

            <main className="container mx-auto px-6 pt-20 pb-32">
                <div className="max-w-4xl mx-auto text-center space-y-8">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/50 border border-secondary text-sm font-medium mb-6">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                            </span>
                            Now powered by Google Gemini 1.5
                        </div>
                        <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-foreground to-foreground/60 pb-2">
                            The AI CFO that <br />
                            <span className="text-primary">thinks for you</span>.
                        </h1>
                    </div>

                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Pulse analyzes your financials, predicts cash flow risks, and answers complex questions in real-time. Stop guessing and start knowing.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                        <Button size="lg" className="h-12 px-8 text-lg rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all" onClick={() => navigate('/dashboard')}>
                            Get Started <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                        <Button size="lg" variant="outline" className="h-12 px-8 text-lg rounded-full" onClick={() => navigate('/dashboard')}>
                            View Demo
                        </Button>
                    </div>
                </div>

                {/* Feature Grid */}
                <div className="grid md:grid-cols-3 gap-6 mt-32">
                    {[
                        {
                            icon: Shield,
                            title: "Cash Guardian",
                            desc: "Monitor your burn rate and runway with military precision. Never run out of cash unexpectedly."
                        },
                        {
                            icon: BarChart,
                            title: "Profit Architect",
                            desc: "Analyze unit economics, margins, and customers. Find exactly where you are losing money."
                        },
                        {
                            icon: Zap,
                            title: "Instant Answers",
                            desc: "Ask questions like 'Can I hire?' and get answers based on your real-time data."
                        }
                    ].map((feature, i) => (
                        <div
                            key={i}
                            className="p-8 rounded-2xl bg-card border border-border/50 hover:border-primary/50 transition-colors shadow-sm"
                        >
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6">
                                <feature.icon className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                            <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
