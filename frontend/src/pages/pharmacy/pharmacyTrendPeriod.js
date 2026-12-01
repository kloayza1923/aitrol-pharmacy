const PERIOD_COUNT = 6;

const monthLabel = new Intl.DateTimeFormat('es-EC', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
});

export const getPharmacyTrendMonths = (endMonth) => {
    const [year, month] = endMonth.split('-').map(Number);
    return Array.from({ length: PERIOD_COUNT }, (_, index) => {
        const day = new Date(Date.UTC(year, month - PERIOD_COUNT + index, 1));
        return {
            period: day.toISOString().slice(0, 7),
            label: monthLabel.format(day),
            x: index + 1,
        };
    });
};
