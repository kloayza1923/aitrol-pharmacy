const finiteNumber = (value) => {
    if (typeof value !== 'number' && !(typeof value === 'string' && value.trim())) {
        return null;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
};

export const calculateLinearRegression = (series = [], {
    minObservations = 1,
    clampTrend = true,
    rSquaredForConstant = 1,
} = {}) => {
    const points = series.map((point, index) => ({
        ...point,
        x: finiteNumber(point?.x) ?? index + 1,
        value: finiteNumber(point?.value),
        trend: null,
    }));
    const observed = points.filter((point) => point.value !== null);
    const count = observed.length;

    if (count < minObservations || !count) {
        return { slope: 0, intercept: 0, rSquared: null, hasTrend: false, points };
    }

    const meanX = observed.reduce((total, point) => total + point.x, 0) / count;
    const meanY = observed.reduce((total, point) => total + point.value, 0) / count;
    const variationX = observed.reduce((total, point) => total + (point.x - meanX) ** 2, 0);
    const jointVariation = observed.reduce(
        (total, point) => total + (point.x - meanX) * (point.value - meanY),
        0,
    );
    if (!variationX && minObservations > 1) {
        return { slope: 0, intercept: 0, rSquared: null, hasTrend: false, points };
    }

    const slope = variationX ? jointVariation / variationX : 0;
    const intercept = meanY - slope * meanX;
    const totalVariation = observed.reduce(
        (total, point) => total + (point.value - meanY) ** 2,
        0,
    );
    const residualVariation = observed.reduce(
        (total, point) => total + (point.value - (slope * point.x + intercept)) ** 2,
        0,
    );
    const rSquared = totalVariation === 0
        ? rSquaredForConstant
        : Math.max(0, Math.min(1, 1 - residualVariation / totalVariation));

    return {
        slope,
        intercept,
        rSquared,
        hasTrend: true,
        points: points.map((point) => {
            if (point.value === null) return point;
            const trend = slope * point.x + intercept;
            return { ...point, trend: clampTrend ? Math.max(0, trend) : trend };
        }),
    };
};
