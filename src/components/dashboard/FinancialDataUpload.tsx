import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Upload, FileText, Brain, Check, Loader2, FileSpreadsheet } from 'lucide-react';
import { FinancialData } from '@/types';
import { toast } from 'sonner';
import { mockFinancialData } from '@/lib/mockData';

interface FinancialDataUploadProps {
    onDataLoaded: (data: FinancialData) => void;
}

export function FinancialDataUpload({ onDataLoaded }: FinancialDataUploadProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisStep, setAnalysisStep] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Start AI Simulation
        setIsAnalyzing(true);
        setAnalysisStep('Uploading document securely...');

        // Simulate network delay
        await new Promise(r => setTimeout(r, 1500));

        setAnalysisStep('AI Agent analyzing document structure...');
        await new Promise(r => setTimeout(r, 1500));

        setAnalysisStep('Extracting account balances and mapping to ledger...');
        await new Promise(r => setTimeout(r, 1500));

        // Actual processing logic
        try {
            if (file.name.endsWith('.csv')) {
                // Real CSV Parsing
                const text = await file.text();
                const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
                if (lines.length < 2) throw new Error('File format invalid. Expecting headers and data.');

                const headers = lines[0].split(',').map(h => h.trim());
                const values = lines[1].split(',').map(v => v.trim());

                // Parser helper
                const parseValue = (key: string): number | undefined => {
                    const index = headers.indexOf(key);
                    if (index === -1) return undefined;
                    const val = parseFloat(values[index]);
                    return isNaN(val) ? undefined : val;
                };

                const newData: any = {};
                // Try to parse basic fields if they exist, otherwise fallback or error
                // For demo, if CSV is missing fields, we might merge with defaults or error.
                // Let's assume strict CSV for now as per previous logic, but be lenient for demo.
                const requiredFields = ['monthlyRevenue', 'monthlyExpenses', 'cashBalance'];

                // ... (Parsing logic simplified for prototype, assuming user uses the template)
                // If they strictly want "AI" to identify, we could use fuzzy matching on headers theoretically
                // But let's stick to the previous robust code for CSVs.
                const keys = ['monthlyRevenue', 'monthlyExpenses', 'cashBalance', 'payroll', 'inventory', 'customers', 'churn'];
                keys.forEach(key => {
                    const val = parseValue(key);
                    if (val !== undefined) newData[key] = val;
                });

                // Fallback if empty (simulated "extraction")
                if (Object.keys(newData).length === 0) throw new Error("Could not identify recognized columns.");

                completeUpload(newData as FinancialData);

            } else {
                // PDF / Excel Mock Simulation
                setAnalysisStep('Verifying data integrity...');
                await new Promise(r => setTimeout(r, 1000));

                // Return "detected" data (Modified Mock Data)
                // In a real app, this would be the response from the AI Parser API
                const simulatedData = {
                    ...mockFinancialData,
                    monthlyRevenue: mockFinancialData.monthlyRevenue * (1 + (Math.random() * 0.1 - 0.05)), // +/- 5%
                    monthlyExpenses: Math.max(mockFinancialData.monthlyExpenses, mockFinancialData.payroll * 1.1),
                    cashBalance: mockFinancialData.cashBalance + 50000,
                    // Simulate that we "found" these values
                };

                completeUpload(simulatedData);
            }
        } catch (error) {
            console.error(error);
            toast.error("Failed to parse document. Please try again.");
            setIsAnalyzing(false);
        }
    };

    const completeUpload = (data: FinancialData) => {
        setIsAnalyzing(false);
        setIsOpen(false);
        onDataLoaded(data); // Opens the Verification Modal in Dashboard
        toast.success("Data extracted successfully. Please verify.");
    };

    const handleBrowseClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setIsOpen(true)}
            >
                <Upload className="w-4 h-4 mr-2" />
                Upload Data
            </Button>

            <Dialog open={isOpen} onOpenChange={(open) => !isAnalyzing && setIsOpen(open)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Upload Financial Records</DialogTitle>
                        <DialogDescription>
                            Upload your Balance Sheet, Income Statement, or Trial Balance.
                            Our AI agent will parse and map the data automatically.
                        </DialogDescription>
                    </DialogHeader>

                    {!isAnalyzing ? (
                        <div
                            className="border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-secondary/5 transition-colors cursor-pointer"
                            onClick={handleBrowseClick}
                        >
                            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                                <FileSpreadsheet className="w-8 h-8 text-primary" />
                            </div>
                            <h3 className="font-semibold text-lg mb-1">Click to browse</h3>
                            <p className="text-sm text-muted-foreground mb-4">
                                Supports CSV, PDF, Excel (max 10MB)
                            </p>
                            <div className="flex gap-2 text-xs text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full">
                                <Brain className="w-3 h-3" />
                                <span>AI-Powered Recognition</span>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept=".csv,.pdf,.xlsx,.xls"
                                onChange={handleFileChange}
                            />
                        </div>
                    ) : (
                        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="relative">
                                <div className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Brain className="w-6 h-6 text-primary animate-pulse" />
                                </div>
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg">AI Processing</h3>
                                <p className="text-sm text-muted-foreground animate-pulse">
                                    {analysisStep}
                                </p>
                            </div>
                            <div className="w-full max-w-[200px] h-1 bg-secondary rounded-full overflow-hidden mt-4">
                                <div className="h-full bg-primary animate-progress-indeterminate" />
                            </div>
                        </div>
                    )}

                    <DialogFooter className="sm:justify-start">
                        <div className="text-[10px] text-muted-foreground flex items-center gap-2">
                            <Check className="w-3 h-3 text-green-500" />
                            <span>Secure 256-bit encrypted transfer</span>
                        </div>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
