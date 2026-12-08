export const formatNumber = (
    value: number,
    options: Intl.NumberFormatOptions = {
        maximumFractionDigits: 100, // Max
    }
) => value.toLocaleString('en-US', options);
