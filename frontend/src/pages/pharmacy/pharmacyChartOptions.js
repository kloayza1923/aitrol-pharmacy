export const chartOptions = (items, field) => [...new Set(items.map((item) => item[field]))]
    .sort((first, second) => first.localeCompare(second, 'es-EC'));
