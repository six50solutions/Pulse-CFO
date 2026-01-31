import { useState, useEffect } from 'react';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { supabase } from '@/integrations/supabase/client';
import { Building2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';

interface Company {
    id: string;
    name: string;
}

interface CompanySwitcherProps {
    currentCompanyName: string;
    onCompanyChange: (companyId: string) => void;
    onAddCompany?: () => void;
}

export function CompanySwitcher({ currentCompanyName, onCompanyChange, onAddCompany }: CompanySwitcherProps) {
    const { session } = useAuth();
    const [companies, setCompanies] = useState<Company[]>([]);

    useEffect(() => {
        if (session?.user) {
            const fetchCompanies = async () => {
                const { data } = await supabase
                    .from('companies')
                    .select('id, name')
                    .eq('user_id', session.user.id);

                if (data) {
                    setCompanies(data);
                }
            };
            fetchCompanies();
        }
    }, [session, currentCompanyName]); // Refresh if name changes or session likely stable

    // Find ID of current company to set value
    const currentCompany = companies.find(c => c.name === currentCompanyName);

    return (
        <div className="flex items-center gap-2">
            <Select
                value={currentCompany?.id || ''}
                onValueChange={onCompanyChange}
            >
                <SelectTrigger className="w-[200px] h-9 border-primary/20 bg-background/50 backdrop-blur-sm focus:ring-primary/20">
                    <div className="flex items-center gap-2 truncate">
                        <Building2 className="w-4 h-4 text-muted-foreground" />
                        <SelectValue placeholder="Select entity">
                            {currentCompanyName}
                        </SelectValue>
                    </div>
                </SelectTrigger>
                <SelectContent>
                    {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                            {company.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {onAddCompany && (
                <Button
                    variant="outline"
                    size="icon"
                    className="w-9 h-9 border-primary/20 bg-background/50 backdrop-blur-sm hover:bg-primary/20 hover:text-primary"
                    onClick={onAddCompany}
                    title="Add New Company"
                >
                    <Plus className="w-4 h-4" />
                </Button>
            )}
        </div>
    );
}
