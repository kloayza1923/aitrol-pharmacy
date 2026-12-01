import { useId, useState } from 'react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import './pharmacyDoctorScatter.css';

const PAGE_SIZE = 5;
const formatCount = new Intl.NumberFormat('es-EC');
const currency = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });
const formatValue = (value) => value == null ? 'Sin costo registrado' : currency.format(value);

const integerScale = (maximum) => {
    const target = Math.max(1, Math.ceil(maximum / 4));
    const magnitude = 10 ** Math.floor(Math.log10(target));
    const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((value) => value >= target);
    const intervals = Math.max(1, Math.ceil(maximum / step));
    return {
        maximum: intervals * step,
        ticks: Array.from({ length: intervals + 1 }, (_, index) => index * step),
    };
};

const groupByCoordinate = (items) => {
    const groups = new Map();
    for (const { label, prescriptions, count: fallback, frequency, value } of items) {
        const count = frequency ?? fallback;
        if (typeof label !== 'string' || !label.trim()
            || !Number.isSafeInteger(prescriptions) || prescriptions < 0
            || !Number.isFinite(count) || count < 0) continue;
        const key = `${prescriptions}:${count}`;
        const group = groups.get(key) || { key, prescriptions, count, value: null, doctors: [] };
        group.doctors.push({ label, value });
        if (value != null) group.value = (group.value ?? 0) + value;
        groups.set(key, group);
    }
    return [...groups.values()]
        .sort((first, second) => first.prescriptions - second.prescriptions || first.count - second.count)
        .map((group) => ({
            ...group,
            doctors: group.doctors.sort((first, second) => first.label.localeCompare(second.label, 'es-EC')),
        }));
};

const groupLabel = ({ prescriptions, count, doctors, value }) =>
    `${formatCount.format(prescriptions)} ${prescriptions === 1 ? 'receta' : 'recetas'}, ${formatCount.format(count)} ${count === 1 ? 'unidad' : 'unidades'}, ${formatValue(value)} · ${formatCount.format(doctors.length)} ${doctors.length === 1 ? 'médico' : 'médicos'}`;

const axisPercentage = (value, scale) => `${value * 100 / scale.maximum}%`;

const ScatterPlot = ({ groups, highlightLabel }) => {
    const detailId = useId();
    const [selection, setSelection] = useState(null);
    const highlighted = groups.find((group) => group.doctors.some((doctor) => doctor.label === highlightLabel));
    const active = groups.find((group) => group.key === selection?.key) || highlighted || groups[0];
    const xScale = integerScale(groups[groups.length - 1].prescriptions);
    const yScale = integerScale(groups.reduce((maximum, group) => Math.max(maximum, group.count), 0));
    const highlightedIndex = active.doctors.findIndex((doctor) => doctor.label === highlightLabel);
    const defaultPage = Math.max(0, Math.floor(highlightedIndex / PAGE_SIZE));
    const pageCount = Math.ceil(active.doctors.length / PAGE_SIZE);
    const page = Math.min(selection?.page ?? defaultPage, pageCount - 1);
    const firstDoctor = page * PAGE_SIZE;
    const visibleDoctors = active.doctors.slice(firstDoctor, firstDoctor + PAGE_SIZE);
    const selectGroup = (key) => setSelection({ key, page: null });
    const changePage = (page) => setSelection({ key: active.key, page });

    return (
        <section className="dn-pharmacy-scatter" aria-label="Dispersión por médico">
            <p className="dn-pharmacy-scatter-legend">
                Cada punto agrupa médicos con el mismo número de recetas con entrega y unidades. Selecciónalo para ver sus nombres.
            </p>
            <div className="dn-pharmacy-scatter-layout">
                <div className="dn-pharmacy-scatter-chart">
                    <span className="dn-pharmacy-scatter-axis-y">Unidades despachadas</span>
                    <div className="dn-pharmacy-scatter-plot" role="group" aria-label="Recetas con entrega por unidades despachadas">
                        {yScale.ticks.map((value) => (
                            <div className="dn-pharmacy-scatter-tick-y" key={value}
                                data-origin={value === 0 || undefined}
                                style={{ '--scatter-tick': axisPercentage(value, yScale) }} aria-hidden="true">
                                <span>{formatCount.format(value)}</span>
                            </div>
                        ))}
                        {xScale.ticks.map((value) => (
                            <div className="dn-pharmacy-scatter-tick-x" key={value}
                                data-origin={value === 0 || undefined}
                                style={{ '--scatter-tick': axisPercentage(value, xScale) }} aria-hidden="true">
                                <span>{formatCount.format(value)}</span>
                            </div>
                        ))}
                        {groups.map((group) => {
                            const isHighlighted = group.doctors.some((doctor) => doctor.label === highlightLabel);
                            const label = groupLabel(group);
                            return (
                                <button
                                    key={group.key}
                                    type="button"
                                    className="dn-pharmacy-scatter-point"
                                    data-highlight={isHighlighted || undefined}
                                    aria-label={isHighlighted ? `${label}, incluye a ${highlightLabel}` : label}
                                    aria-controls={detailId}
                                    aria-pressed={active.key === group.key}
                                    title={isHighlighted ? `${label}, incluye a ${highlightLabel}` : label}
                                    style={{
                                        '--scatter-x': axisPercentage(group.prescriptions, xScale),
                                        '--scatter-y': axisPercentage(group.count, yScale),
                                    }}
                                    onClick={() => selectGroup(group.key)}
                                >
                                    {group.doctors.length > 1 && <span aria-hidden="true">{formatCount.format(group.doctors.length)}</span>}
                                </button>
                            );
                        })}
                    </div>
                    <span className="dn-pharmacy-scatter-axis-x">Recetas con entrega</span>
                </div>
                <section className="dn-pharmacy-scatter-detail" id={detailId} aria-label="Médicos del punto seleccionado">
                    <label className="dn-pharmacy-field">
                        <span>Punto del gráfico</span>
                        <select value={active.key} onChange={(event) => selectGroup(event.target.value)}>
                            {groups.map((group) => <option key={group.key} value={group.key}>{groupLabel(group)}</option>)}
                        </select>
                    </label>
                    <ul className="dn-pharmacy-scatter-doctors" aria-label="Médicos coincidentes">
                        {visibleDoctors.map((doctor, index) => (
                            <li key={firstDoctor + index} aria-current={doctor.label === highlightLabel ? 'true' : undefined}>
                                <span>{doctor.label}</span><strong>{formatValue(doctor.value)}</strong>
                            </li>
                        ))}
                    </ul>
                    {pageCount > 1 && (
                        <nav className="dn-pharmacy-pagination" aria-label="Paginación de médicos coincidentes">
                            <button type="button" className="dn-icon-button" disabled={page === 0}
                                onClick={() => changePage(page - 1)} aria-label="Página anterior de médicos">
                                <IconChevronLeft size={18} />
                            </button>
                            <span role="status">Página {page + 1} de {pageCount}</span>
                            <button type="button" className="dn-icon-button" disabled={page === pageCount - 1}
                                onClick={() => changePage(page + 1)} aria-label="Página siguiente de médicos">
                                <IconChevronRight size={18} />
                            </button>
                        </nav>
                    )}
                </section>
            </div>
        </section>
    );
};

const PharmacyDoctorScatter = ({ items = [], highlightLabel }) => {
    const groups = groupByCoordinate(items);
    return groups.length
        ? <ScatterPlot key={highlightLabel ?? ''} groups={groups} highlightLabel={highlightLabel} />
        : <p className="dn-pharmacy-empty">No hay registros publicados para mostrar la dispersión.</p>;
};

export default PharmacyDoctorScatter;
