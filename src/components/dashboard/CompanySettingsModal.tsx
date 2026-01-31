import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BusinessProfile } from '@/types';
import { supabase } from '@/integrations/supabase/client';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface CompanySettingsModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    profile: BusinessProfile;
    onUpdate: (updatedProfile: BusinessProfile) => void;
    onDelete: () => void;
}

export function CompanySettingsModal({
    isOpen,
    onOpenChange,
    profile,
    onUpdate,
    onDelete
}: CompanySettingsModalProps) {
    const [formData, setFormData] = useState<Partial<BusinessProfile>>({});
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                companyName: profile.companyName,
                address: profile.address || '',
                ein: profile.ein || '',
                employeeCount: profile.employeeCount
            });
            setIsDeleting(false);
        }
    }, [isOpen, profile]);

    const handleSave = async () => {
        try {
            if (!profile.id) {
                toast.error("Company ID missing. Cannot update.");
                return;
            }

            const { error } = await supabase
                .from('companies')
                .update({
                    name: formData.companyName,
                    address: formData.address,
                    ein: formData.ein,
                    employee_count: formData.employeeCount?.toString()
                })
                .eq('id', profile.id);

            if (error) throw error;

            onUpdate({
                ...profile,
                companyName: formData.companyName!,
                address: formData.address,
                ein: formData.ein,
                employeeCount: formData.employeeCount
            });
            toast.success('Company details updated');
            onOpenChange(false);

        } catch (e: any) {
            toast.error('Error updating company: ' + e.message);
        }
    };

    const handleDelete = async () => {
        try {
            if (!profile.id) {
                toast.error("Company ID missing. Cannot delete.");
                return;
            }

            const { error } = await supabase.from('companies').delete().eq('id', profile.id);
            if (error) throw error;

            toast.success('Company deleted');
            onOpenChange(false);
            onDelete(); // Triggers UI refresh/logout/reset
        } catch (e: any) {
            toast.error('Error deleting company: ' + e.message);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Company Settings</DialogTitle>
                    <DialogDescription>
                        Update your business details or manage data.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Company Name</Label>
                        <Input
                            value={formData.companyName || ''}
                            onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Address</Label>
                        <Input
                            value={formData.address || ''}
                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                            placeholder="123 Business Rd"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>EIN / Tax ID</Label>
                        <Input
                            value={formData.ein || ''}
                            onChange={e => setFormData({ ...formData, ein: e.target.value })}
                            placeholder="XX-XXXXXXX"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>Number of Employees</Label>
                        <Input
                            type="number"
                            value={formData.employeeCount || ''}
                            onChange={e => {
                                const val = parseInt(e.target.value);
                                setFormData({ ...formData, employeeCount: isNaN(val) ? undefined : val });
                            }}
                            placeholder="e.g. 10"
                        />
                    </div>
                </div>

                <div className="pt-4 border-t border-border mt-4">
                    {!isDeleting ? (
                        <Button
                            variant="ghost"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10 w-full justify-start px-2"
                            onClick={() => setIsDeleting(true)}
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Company Data
                        </Button>
                    ) : (
                        <div className="bg-destructive/10 p-4 rounded-lg space-y-3">
                            <div className="flex items-center gap-2 text-destructive font-medium">
                                <AlertTriangle className="w-4 h-4" />
                                Danger Zone
                            </div>
                            <p className="text-sm text-muted-foreground">
                                Are you sure? This will permanently delete <strong>{profile.companyName}</strong> and all associated financial records. This action cannot be undone.
                            </p>
                            <div className="flex gap-2">
                                <Button variant="destructive" size="sm" onClick={handleDelete}>Yes, Delete Everything</Button>
                                <Button variant="outline" size="sm" onClick={() => setIsDeleting(false)}>Cancel</Button>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    {!isDeleting && (
                        <>
                            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button onClick={handleSave}>Save Changes</Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
