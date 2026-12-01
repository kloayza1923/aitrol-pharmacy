import { useId } from 'react';
import { calculateLinearRegression } from '../../utils/linearRegression';

const WIDTH = 760;
const HEIGHT = 270;
const PADDING = { top: 22, right: 22, bottom: 48, left: 58 };

const compactNumber = new Intl.NumberFormat('es-EC', {
    notation: 'compact',
    maximumFractionDigits: 1,
});

const formatValue = (value, unit) => (
    unit === 'USD'
        ? `$${Number(value).toLocaleString('es-EC', { maximumFractionDigits: 0 })}`
        : compactNumber.format(Number(value) || 0)
);

const LinearRegressionChart = ({ series = [], unit = '', minObservations = 1, countScale = false }) => {
    const plotClipId = useId();
    const regression = calculateLinearRegression(series, {
        minObservations,
        clampTrend: !countScale,
        rSquaredForConstant: countScale ? null : 1,
    });
    const { points } = regression;
    const observed = points.filter((point) => point.value !== null);
    const maximum = Math.max(1, ...observed.flatMap((point) => [point.value, point.trend ?? 0]));
    const yMaximum = countScale ? Math.ceil(maximum / 4) * 4 : maximum * 1.12;
    const plotWidth = WIDTH - PADDING.left - PADDING.right;
    const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
    const firstX = points[0]?.x ?? 1;
    const lastX = points.at(-1)?.x ?? firstX;
    const xFor = (x) => PADDING.left + (
        lastX === firstX ? plotWidth / 2 : (x - firstX) * plotWidth / (lastX - firstX)
    );
    const yFor = (value) => PADDING.top + plotHeight - (value / yMaximum) * plotHeight;
    const actualPath = points
        .map((point, index) => {
            if (point.value === null) return '';
            const previous = points[index - 1];
            const isAdjacent = previous?.value != null && point.x - previous.x === 1;
            return `${isAdjacent ? 'L' : 'M'} ${xFor(point.x)} ${yFor(point.value)}`;
        })
        .join(' ');
    const fitted = regression.hasTrend ? observed : [];
    const trendPath = fitted
        .map((point, index) => `${index ? 'L' : 'M'} ${xFor(point.x)} ${yFor(point.trend)}`)
        .join(' ');
    const yTicks = [0, 0.25, 0.5, 0.75, 1];
    const chartLabel = `Serie mensual${unit ? ` de ${unit}` : ''}${regression.hasTrend ? ' con regresión lineal' : ''}`;

    return (
        <div className="dn-analytics-chart-wrap">
            <div className="dn-analytics-legend" aria-label="Leyenda del gráfico">
                <span><i className="actual" />Valor mensual</span>
                {regression.hasTrend && (
                    <>
                        <span><i className="trend" />Regresión lineal</span>
                        <strong>R² {regression.rSquared?.toFixed(2) ?? 'no definido'}</strong>
                    </>
                )}
            </div>
            <svg
                className="dn-analytics-chart"
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                role="img"
                aria-label={chartLabel}
            >
                <defs>
                    <clipPath id={plotClipId}>
                        <rect x={PADDING.left} y={PADDING.top} width={plotWidth} height={plotHeight} />
                    </clipPath>
                </defs>
                {yTicks.map((ratio) => {
                    const y = PADDING.top + plotHeight - ratio * plotHeight;
                    return (
                        <g key={ratio}>
                            <line
                                x1={PADDING.left}
                                x2={WIDTH - PADDING.right}
                                y1={y}
                                y2={y}
                                className="dn-chart-grid-line"
                            />
                            <text x={PADDING.left - 10} y={y + 4} textAnchor="end" className="dn-chart-axis-label">
                                {formatValue(yMaximum * ratio, unit)}
                            </text>
                        </g>
                    );
                })}
                <line
                    x1={PADDING.left}
                    x2={PADDING.left}
                    y1={PADDING.top}
                    y2={HEIGHT - PADDING.bottom}
                    className="dn-chart-axis-line"
                />
                <line
                    x1={PADDING.left}
                    x2={WIDTH - PADDING.right}
                    y1={HEIGHT - PADDING.bottom}
                    y2={HEIGHT - PADDING.bottom}
                    className="dn-chart-axis-line"
                />
                {points.map((point, index) => (
                    <g key={point.period || point.x}>
                        {(points.length <= 6 || index % 2 === 0 || index === points.length - 1) ? (
                            <text
                                x={xFor(point.x)}
                                y={HEIGHT - 20}
                                textAnchor="middle"
                                className="dn-chart-axis-label"
                            >
                                {point.label}
                            </text>
                        ) : null}
                    </g>
                ))}
                {!!observed.length && <path d={actualPath} className="dn-chart-actual-line" />}
                {trendPath && <path d={trendPath} className="dn-chart-trend-line" clipPath={`url(#${plotClipId})`} />}
                {observed.map((point) => (
                    <circle
                        key={`point-${point.period || point.x}`}
                        cx={xFor(point.x)}
                        cy={yFor(point.value)}
                        r="4.5"
                        className="dn-chart-point"
                    >
                        <title>{`${point.label}: ${countScale ? point.value.toLocaleString('es-EC') : formatValue(point.value, unit)}`}</title>
                    </circle>
                ))}
            </svg>
            {regression.hasTrend ? (
                <p className="dn-regression-equation">
                    Tendencia: y = {regression.slope.toFixed(2)}x {regression.intercept < 0 ? '−' : '+'} {Math.abs(regression.intercept).toFixed(2)}
                </p>
            ) : (
                <p className="dn-regression-equation">
                    La regresión requiere al menos {minObservations} meses con datos publicados.
                </p>
            )}
        </div>
    );
};

export default LinearRegressionChart;
