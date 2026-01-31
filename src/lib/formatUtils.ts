export const formatCurrency = (value: number): string => {
    if (value === 0) return '$0';

    // For very large numbers (millions), stick to short format or full with commas?
    // User asked for "with commas as need", usually implies $1,234,567.00
    // But let's check magnitude.
    // Actually standard Intl.NumberFormat is best.

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
};

export const formatCompactCurrency = (value: number): string => {
    if (value >= 1000000) {
        return `$${(value / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
    }
    if (value >= 1000) {
        return `$${(value / 1000).toFixed(1).replace(/\.0$/, '')}K`;
    }
    return formatCurrency(value);
};

export const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
};

export const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('en-US').format(value);
};

export const formatValue = (value: number, unit: string): string => {
    if (!Number.isFinite(value)) return '-'; // Handle NaN or Infinity

    switch (unit) {
        case 'currency':
            return formatCurrency(value);
        case 'compact_currency':
            return formatCompactCurrency(value);
        case 'percentage':
            return formatPercentage(value);
        case 'months':
            return `${value.toFixed(1)}mo`;
        default:
            return formatNumber(value);
    }
};
