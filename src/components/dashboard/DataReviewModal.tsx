import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FinancialData, BusinessProfile } from '@/types';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface DataReviewModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    initialData: FinancialData;
    onConfirm: (data: FinancialData) => void;
    profile: BusinessProfile;
}

export function DataReviewModal({ isOpen, onOpenChange, initialData, onConfirm, profile }: DataReviewModalProps) {
    const [data, setData] = useState<FinancialData>(initialData);

    // Reset local state when initialData changes or modal opens
    useEffect(() => {
        setData(initialData);
    }, [initialData, isOpen]);

    const handleChange = (field: keyof FinancialData, value: string) => {
        let numValue: number;

        // Force integer for count-based metrics
        if (field === 'employees' || field === 'customers') {
            numValue = parseInt(value);
        } else {
            numValue = parseFloat(value);
        }

        if (isNaN(numValue)) {
            numValue = 0;
        }

        let updatedData = { ...data, [field]: numValue };

        // Enforce logic: Total Expenses >= Payroll
        if (field === 'payroll') {
            if (numValue > updatedData.monthlyExpenses) {
                updatedData.monthlyExpenses = numValue;
                toast.info("Total Expenses updated to match Payroll amount.");
            }
        } else if (field === 'monthlyExpenses') {
            if (numValue < updatedData.payroll) {
                // Prevent expenses from being set below payroll
                toast.warning("Expenses cannot be less than Payroll.");
                return; // Do not update state if this condition is violated
            }
        }

        setData(updatedData);
    };

    const handleSave = () => {
        onConfirm(data);
        onOpenChange(false);
    };

    const showInventory = ['retail', 'ecommerce', 'restaurant', 'trades'].includes(profile.industry);

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-primary" />
                        Review & Validate Data
                    </DialogTitle>
                    <DialogDescription>
                        Please review the financial data below. You can make adjustments before updating your dashboard.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                    <div className="space-y-4">
                        <h3 className="font-medium text-sm flex items-center gap-2 text-muted-foreground border-b pb-2">
                            Monthly Figures
                        </h3>
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                Monthly Revenue ($)
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                        <TooltipContent><p>Total income recognized this month.</p></TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </Label>
                            <Input
                                type="number"
                                value={data.monthlyRevenue || ''}
                                onChange={(e) => handleChange('monthlyRevenue', e.target.value)}
                                placeholder="0"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                Monthly Expenses ($)
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                        <TooltipContent><p>Total costs incurred this month, including payroll.</p></TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </Label>
                            <Input
                                type="number"
                                value={data.monthlyExpenses || ''}
                                onChange={(e) => handleChange('monthlyExpenses', e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                Payroll ($)
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                        <TooltipContent><p>Total salaries, wages, and benefits paid.</p></TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </Label>
                            <Input
                                type="number"
                                value={data.payroll || ''}
                                onChange={(e) => handleChange('payroll', e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="flex items-center gap-2">
                                Employees
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                        <TooltipContent><p>Current full-time equivalent employees.</p></TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </Label>
                            <Input
                                type="number"
                                step="1"
                                value={data.employees || ''}
                                onChange={(e) => handleChange('employees', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="font-medium text-sm flex items-center gap-2 text-muted-foreground border-b pb-2">
                            Assets & Metrics
                        </h3>
                        <div className="space-y-2">
                            <Label>Cash on Hand ($)</Label>
                            <Input
                                type="number"
                                value={data.cashBalance || ''}
                                onChange={(e) => handleChange('cashBalance', e.target.value)}
                            />
                        </div>

                        {showInventory && (
                            <div className="space-y-2">
                                <Label>Inventory Value ($)</Label>
                                <Input
                                    type="number"
                                    value={data.inventory}
                                    onChange={(e) => handleChange('inventory', e.target.value)}
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    Customers
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                            <TooltipContent><p>Total number of active, paying customers.</p></TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </Label>
                                <Input
                                    type="number"
                                    step="1"
                                    value={data.customers || ''}
                                    onChange={(e) => handleChange('customers', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2">
                                    Churn (%)
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                            <TooltipContent><p>Percentage of customers lost this month.</p></TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </Label>
                                <Input
                                    type="number"
                                    step="0.1"
                                    value={data.churn || ''}
                                    onChange={(e) => handleChange('churn', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-secondary/20 p-4 rounded-lg flex items-start gap-3 text-sm text-muted-foreground">
                    <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    <div>
                        Calculated Run Rate: <span className="font-mono font-medium text-foreground">
                            ${(data.monthlyRevenue * 12).toLocaleString()}
                        </span>
                        <br />
                        Calculated Burn: <span className="font-mono font-medium text-foreground">
                            ${data.monthlyExpenses.toLocaleString()}/mo
                        </span>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSave}>Confirm & Update Dashboard</Button>
                </DialogFooter>
            </DialogContent >
        </Dialog >
    );
}
