import { useState } from 'react';
import PharmacyChartChoice from './PharmacyChartChoice';
import { chartOptions } from './pharmacyChartOptions';
import './pharmacyChartViews.css';

const ageBands = [
    ['0–17 años', '0–17'],
    ['18–34 años', '18–34'],
    ['35–49 años', '35–49'],
    ['50–64 años', '50–64'],
    ['65 años o más', '65+'],
];
const unknownAge = 'Sin edad registrada';
const integer = new Intl.NumberFormat('es-EC');
const currency = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

const PharmacyAgeDistribution = ({ items, totals }) => {
    const [medication, setMedication] = useState('');
    const rows = medication ? items.filter(({ detail }) => detail === medication) : totals;
    const metrics = new Map(rows.map((item) => [item.label, item]));
    const counts = new Map(rows.map((item) => [item.label, item.frequency ?? item.count]));
    const labels = counts.has(unknownAge) ? [...ageBands, [unknownAge, 'Sin edad']] : ageBands;
    const maximum = Math.max(1, ...counts.values());
    const scale = Math.ceil(maximum / 4) * 4;

    return (
        <>
            {items.length > 0 && (
                <div className="dn-pharmacy-single-filter">
                    <PharmacyChartChoice label="Medicamento" allLabel="Todos los medicamentos"
                        options={chartOptions(items, 'detail')} value={medication} onChange={setMedication} />
                </div>
            )}
            {rows.length > 0 ? (
                <figure className="dn-pharmacy-service-chart dn-pharmacy-age-chart">
                    <figcaption><strong>Unidades entregadas por rango de edad</strong></figcaption>
                    <div className="dn-pharmacy-age-plot">
                        <div className="dn-pharmacy-age-ticks" aria-hidden="true">
                            {[4, 3, 2, 1, 0].map((step) => <span key={step}>{integer.format(scale * step / 4)}</span>)}
                        </div>
                        <ul className="dn-pharmacy-age-columns" aria-label="Distribución por rangos de edad">
                            {labels.map(([label, shortLabel]) => {
                                const count = counts.get(label);
                                const item = metrics.get(label);
                                const value = item?.value == null ? 'Sin costo registrado' : currency.format(item.value);
                                return (
                                    <li key={label} title={label}
                                        aria-label={`${label}: ${count === undefined ? 'sin dato publicado' : `frecuencia ${integer.format(count)}, valor ${value}`}`}>
                                        <div className="dn-pharmacy-age-track" aria-hidden="true"
                                            style={{ '--dn-age-value': `${(count || 0) / scale * 100}%` }}>
                                            {count !== undefined && <span className="dn-pharmacy-age-bar" />}
                                            <strong>{count === undefined ? '—' : integer.format(count)}</strong>
                                        </div>
                                        <span>{shortLabel}</span>
                                        {item && <small>{value}</small>}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                    {labels.some(([label]) => !counts.has(label)) && <p>— Sin dato publicado</p>}
                </figure>
            ) : (
                <p className="dn-pharmacy-empty">Sin datos suficientes para distribuir por edad.</p>
            )}
        </>
    );
};

export default PharmacyAgeDistribution;
