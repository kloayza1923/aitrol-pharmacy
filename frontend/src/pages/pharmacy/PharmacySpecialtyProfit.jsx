import { useEffect, useState } from 'react';
import { pharmacyApi } from '../../api/pharmacy.api';
import { getDemoSpecialtyProfit } from './pharmacyDemo';
import { currentPharmacyMonth } from './usePharmacyReport';

const amount = new Intl.NumberFormat('es-EC');
const currency = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });
const monthName = new Intl.DateTimeFormat('es-EC', { month: 'long', timeZone: 'UTC' });
const months = Array.from({ length: 12 }, (_, index) => monthName.format(Date.UTC(2000, index, 1)));
const formatCurrency = (value) => value == null ? 'Sin costo' : currency.format(value);

const SpecialtyProfitTable = ({ items }) => {
    const [expanded, setExpanded] = useState(false);
    const highestProfit = items[0].profit;
    const leaders = highestProfit == null ? [] : items.filter((item) => item.profit === highestProfit);
    const visibleCount = Math.max(5, leaders.length);
    const visibleItems = expanded ? items : items.slice(0, visibleCount);

    return (
        <>
            {leaders.length > 0 && (
                <p className="dn-pharmacy-profit-leader" role="status">
                    <span>{leaders.length === 1 ? 'Mayor ganancia estimada' : 'Empate en la mayor ganancia estimada'}</span>
                    <strong>{leaders.map(({ specialty }) => specialty).join(', ')}</strong>
                    <strong>{currency.format(highestProfit)}</strong>
                </p>
            )}
            <div className="dn-pharmacy-profit-scroll">
                <table className="dn-pharmacy-trend-table" aria-label="Especialidades ordenadas por ganancia estimada">
                    <thead>
                        <tr>
                            <th scope="col">Especialidad</th>
                            <th scope="col">Unidades</th>
                            <th scope="col">Valor de venta</th>
                            <th scope="col" aria-sort="descending">Ganancia estimada</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibleItems.map((item) => (
                            <tr key={item.specialty}>
                                <th scope="row">{item.specialty}</th>
                                <td>
                                    {amount.format(item.frequency)}
                                    {item.priced_frequency !== item.frequency && (
                                        <small>{amount.format(item.priced_frequency)} unidades con costo</small>
                                    )}
                                </td>
                                <td>{formatCurrency(item.value)}</td>
                                <td>
                                    <strong>{formatCurrency(item.profit)}</strong>
                                    {item.demo_cost_frequency > 0 && (
                                        <small>{amount.format(item.demo_cost_frequency)} con costo de demostración</small>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {items.length > visibleCount && (
                <button type="button" className="dn-page-button" aria-expanded={expanded}
                    onClick={() => setExpanded((value) => !value)}>
                    {expanded ? 'Mostrar menos' : `Ver las ${amount.format(items.length)} especialidades`}
                </button>
            )}
        </>
    );
};

const PharmacySpecialtyProfit = ({ demo, defaultPeriod, medication, active, visible }) => {
    const [defaultYear, defaultMonth] = defaultPeriod.split('-').map(Number);
    const [latestYear, latestMonth] = (demo ? defaultPeriod : currentPharmacyMonth()).split('-').map(Number);
    const [year, setYear] = useState(defaultYear);
    const [month, setMonth] = useState(demo ? 0 : defaultMonth);
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const key = JSON.stringify([year, month, medication, attempt]);

    useEffect(() => {
        if (demo || !active) return;
        const controller = new AbortController();
        pharmacyApi.getSpecialtyProfit({ year, month, medication, signal: controller.signal })
            .then((items) => {
                if (!controller.signal.aborted) setResult({ key, items });
            })
            .catch(() => {
                if (!controller.signal.aborted) setResult({ key, error: true });
            });
        return () => controller.abort();
    }, [active, demo, key, medication, month, year]);

    if (!visible) return null;

    const report = demo ? { items: getDemoSpecialtyProfit(year, month, medication) } : result?.key === key ? result : null;
    const earliestYear = demo ? latestYear : 2000;

    return (
        <section className="dn-pharmacy-profit">
            <h3>Ganancia estimada por especialidad</h3>
            <p>Diferencia entre el valor de venta y el costo de los medicamentos entregados, según los importes registrados en el despacho.</p>
            <div className="dn-pharmacy-profit-filters">
                <label className="dn-pharmacy-field">
                    <span>Año</span>
                    <select value={year} onChange={(event) => {
                        const nextYear = Number(event.target.value);
                        setYear(nextYear);
                        if (nextYear === latestYear && month > latestMonth) setMonth(0);
                    }}>
                        {Array.from({ length: latestYear - earliestYear + 1 }, (_, index) => latestYear - index)
                            .map((option) => <option key={option}>{option}</option>)}
                    </select>
                </label>
                <label className="dn-pharmacy-field">
                    <span>Mes</span>
                    <select value={month} onChange={(event) => setMonth(Number(event.target.value))}>
                        <option value={0}>Todos los meses</option>
                        {months.slice(0, year === latestYear ? latestMonth : 12).map((label, index) => (
                            <option key={label} value={index + 1}>{label}</option>
                        ))}
                    </select>
                </label>
            </div>

            {!report && <p role="status">Cargando clasificación…</p>}
            {report?.error && (
                <div className="dn-payments-error" role="alert">
                    No se pudo cargar la clasificación.{' '}
                    <button type="button" onClick={() => setAttempt((value) => value + 1)}>Reintentar</button>
                </div>
            )}
            {report?.items?.length === 0 && (
                <p className="dn-pharmacy-empty" role="status">Sin datos suficientes para este período.</p>
            )}
            {report?.items?.length > 0 && <SpecialtyProfitTable key={key} items={report.items} />}
        </section>
    );
};

export default PharmacySpecialtyProfit;
