import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CFOAgent } from './CFOAgent';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FinancialData, BusinessProfile } from '@/types';

// Mock Supabase
const mockInvoke = vi.fn();
vi.mock('@/integrations/supabase/client', () => ({
    supabase: {
        functions: {
            invoke: (...args: any[]) => mockInvoke(...args),
        },
    },
}));

const mockFinancialData: FinancialData = {
    monthlyRevenue: 100000,
    monthlyExpenses: 80000,
    cashBalance: 500000,
    payroll: 40000,
    inventory: 10000,
    customers: 100,
    mrr: 95000,
    churn: 2.5
};

const mockProfile: BusinessProfile = {
    companyName: 'Test Corp',
    industry: 'saas',
    businessModel: 'b2b',
    revenueRange: '1m_5m',
    employeeCount: '16_50'
};

describe('CFOAgent', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the floating button initially', () => {
        render(<CFOAgent financialData={mockFinancialData} profile={mockProfile} />);
        const button = screen.getByTestId('cfo-chat-trigger');
        expect(button).toBeInTheDocument();
    });

    it('opens the chat window when clicked', () => {
        render(<CFOAgent financialData={mockFinancialData} profile={mockProfile} />);

        const button = screen.getByTestId('cfo-chat-trigger');
        fireEvent.click(button);

        expect(screen.getByText('Pulse AI CFO')).toBeInTheDocument();
    });

    it('sends a message and displays the response', async () => {
        mockInvoke.mockResolvedValueOnce({
            data: { reply: 'Here is your analysis.' },
            error: null
        });

        render(<CFOAgent financialData={mockFinancialData} profile={mockProfile} />);

        // Open chat
        const toggleButton = screen.getByTestId('cfo-chat-trigger');
        fireEvent.click(toggleButton);

        const input = screen.getByTestId('cfo-chat-input');
        fireEvent.change(input, { target: { value: 'Can I hire?' } });

        const sendButton = screen.getByTestId('cfo-chat-submit');
        fireEvent.click(sendButton);

        expect(mockInvoke).toHaveBeenCalledWith('chat-cfo', expect.objectContaining({
            body: expect.objectContaining({
                financialData: mockFinancialData,
                messages: expect.arrayContaining([
                    expect.objectContaining({ role: 'user', content: 'Can I hire?' })
                ])
            })
        }));

        // Wait for response text
        await waitFor(() => {
            expect(screen.getByText('Here is your analysis.')).toBeInTheDocument();
        });
    });

    it('handles errors gracefully', async () => {
        mockInvoke.mockResolvedValueOnce({
            data: null,
            error: new Error('Network error')
        });

        render(<CFOAgent financialData={mockFinancialData} profile={mockProfile} />);

        const toggleButton = screen.getByTestId('cfo-chat-trigger');
        fireEvent.click(toggleButton);

        const input = screen.getByTestId('cfo-chat-input');
        fireEvent.change(input, { target: { value: 'Error test' } });

        const sendButton = screen.getByTestId('cfo-chat-submit');
        fireEvent.click(sendButton);

        await waitFor(() => {
            expect(screen.getByText(/I apologize, but I encountered an error/)).toBeInTheDocument();
        });
    });
});
