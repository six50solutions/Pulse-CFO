import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, X, MessageSquare, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { FinancialData, BusinessProfile } from '@/types';
import { cn } from '@/lib/utils';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

interface CFOAgentProps {
    financialData: FinancialData;
    profile: BusinessProfile;
}

export function CFOAgent({ financialData, profile }: CFOAgentProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: 'Hello. I am Pulse, your AI CFO. I have analyzed your financial data. Ask me anything about your cash flow, hiring plans, or risks.' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const { data, error } = await supabase.functions.invoke('chat-cfo', {
                body: {
                    messages: [...messages, userMsg],
                    financialData,
                    profile
                }
            });

            if (error) throw error;

            setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
        } catch (error: any) {
            console.error('Chat error:', error);
            let errorMessage = 'I apologize, but I encountered an error analyzing that request.';

            if (error.message?.includes('GEMINI_API_KEY')) {
                errorMessage = 'System Error: GEMINI_API_KEY is missing in Supabase Edge Functions. Please check your dashboard settings.';
            } else if (error.message) {
                errorMessage = `Error: ${error.message}. Please try again.`;
            }

            setMessages(prev => [...prev, { role: 'assistant', content: errorMessage }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="w-[380px] sm:w-[450px]"
                    >
                        <Card className="flex flex-col h-[600px] shadow-2xl border-primary/20 bg-background/95 backdrop-blur-md">
                            {/* Header */}
                            <div className="flex items-center justify-between p-4 border-b border-border/50 bg-primary/5 rounded-t-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                                        <Bot className="w-5 h-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-sm">Pulse AI CFO</h3>
                                        <p className="text-xs text-muted-foreground">Financial Intelligence</p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive">
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>

                            {/* Chat Area */}
                            <ScrollArea className="flex-1 p-4" viewportRef={scrollRef}>
                                <div className="space-y-4">
                                    {messages.map((msg, i) => (
                                        <div
                                            key={i}
                                            className={cn(
                                                "flex gap-3 max-w-[85%]",
                                                msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                                            )}
                                        >
                                            <div className={cn(
                                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                                msg.role === 'user' ? "bg-secondary text-foreground" : "bg-primary/20 text-primary"
                                            )}>
                                                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                                            </div>
                                            <div className={cn(
                                                "p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap",
                                                msg.role === 'user'
                                                    ? "bg-secondary text-secondary-foreground rounded-tr-none"
                                                    : "bg-primary/10 text-foreground border border-primary/10 rounded-tl-none"
                                            )}>
                                                {msg.content}
                                            </div>
                                        </div>
                                    ))}
                                    {isLoading && (
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                                <Bot className="w-4 h-4 text-primary" />
                                            </div>
                                            <div className="bg-primary/10 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                                <span className="text-xs text-muted-foreground">Analyzing financials...</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </ScrollArea>

                            {/* Input */}
                            <div className="p-4 border-t border-border/50 bg-background/50">
                                <form
                                    onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                                    className="flex gap-2"
                                >
                                    <Input
                                        data-testid="cfo-chat-input"
                                        placeholder="Ask a CFO question..."
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        className="flex-1"
                                        disabled={isLoading}
                                    />
                                    <Button type="submit" size="icon" disabled={!input.trim() || isLoading} data-testid="cfo-chat-submit">
                                        <Send className="w-4 h-4" />
                                    </Button>
                                </form>
                            </div>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>

            <Button
                data-testid="cfo-chat-trigger"
                size="lg"
                className={cn(
                    "rounded-full h-14 w-14 shadow-xl transition-all duration-300",
                    isOpen ? "bg-secondary text-secondary-foreground rotate-90 scale-0 opacity-0" : "scale-100 opacity-100"
                )}
                onClick={() => setIsOpen(true)}
            >
                <MessageSquare className="w-6 h-6" />
            </Button>
        </div>
    );
}
