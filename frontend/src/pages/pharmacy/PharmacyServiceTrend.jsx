import { useEffect, useState } from 'react';
import LinearRegressionChart from '../../components/dashboard/LinearRegressionChart';
import { pharmacyApi } from '../../api/pharmacy.api';
import { getDemoServiceTrend, getDemoSpecialtyTrend } from './pharmacyDemo';
import { getPharmacyTrendMonths } from './pharmacyTrendPeriod';

const amount = new Intl.NumberFormat('es-EC');
const currency = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

const PharmacyServiceTrend = ({ demo, month, service, specialty, medication }) => {
    const [report, setReport] = useState(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    const [metric, setMetric] = useState('value');

    useEffect(() => {
        if (demo) return;
        const controller = new AbortController();
        const options = { month, medication, signal: controller.signal };
        const request = specialty === undefined
            ? pharmacyApi.getServiceTrend({ ...options, service })
            : pharmacyApi.getSpecialtyTrend({ ...options, specialty });
        request
            .then((result) => {
                if (!controller.signal.aborted) setReport(result);
            })
            .catch(() => {
                if (!controller.signal.aborted) setFailed(true);
            });
        return () => controller.abort();
    }, [attempt, demo, medication, month, service, specialty]);

    const data = demo
        ? specialty === undefined
            ? getDemoServiceTrend(month, service, medication)
            : getDemoSpecialtyTrend(month, specialty, medication)
        : report;
    if (failed) {
        return (
            <div className="dn-payments-error" role="alert">
                No se pudo cargar la tendencia mensual.{' '}
                <button type="button" onClick={() => {
                    setFailed(false);
                    setAttempt((value) => value + 1);
                }}>
                    Reintentar
                </button>
            </div>
        );
    }
    if (!data) return <p role="status">Cargando tendencia mensual…</p>;

    const monthValues = new Map(data.map((point) => [point.period, point]));
    const series = getPharmacyTrendMonths(month).map((point) => ({
        ...point,
        value: monthValues.get(point.period)?.[metric] ?? null,
    }));

    return (
        <div className="dn-pharmacy-trend">
            <div>
                <div className="dn-pharmacy-source dn-pharmacy-trend-metric" role="group" aria-label="Métrica de tendencia">
                    <button type="button" aria-pressed={metric === 'value'} onClick={() => setMetric('value')}>Valor (USD)</button>
                    <button type="button" aria-pressed={metric === 'frequency'} onClick={() => setMetric('frequency')}>Unidades</button>
                </div>
                <LinearRegressionChart series={series} unit={metric === 'value' ? 'USD' : 'unidades'}
                    minObservations={3} />
            </div>
            <table className="dn-pharmacy-trend-table">
                <caption>Valor y unidades por mes</caption>
                <thead><tr><th scope="col">Mes</th><th scope="col">Unidades</th><th scope="col">Valor</th></tr></thead>
                <tbody>
                    {getPharmacyTrendMonths(month).map(({ period, label }) => {
                        const point = monthValues.get(period);
                        return (
                        <tr key={period}>
                            <th scope="row">{label}</th>
                            <td>{point?.frequency == null ? 'Sin dato' : amount.format(point.frequency)}</td>
                            <td>{point?.value == null ? 'Sin dato' : currency.format(point.value)}</td>
                        </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default PharmacyServiceTrend;
