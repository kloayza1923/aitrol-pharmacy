import { useState } from 'react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

const ROWS_PER_PAGE = 4;
const COLUMNS_PER_PAGE = 3;
const currency = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

const HeatmapPage = ({ label, page, pages, onChange }) => pages > 1 && (
    <nav className="dn-pharmacy-pagination" aria-label={`Paginación de ${label.toLowerCase()}`}>
        <button type="button" className="dn-icon-button" aria-label={`${label}: página anterior`}
            disabled={page === 0} onClick={() => onChange(page - 1)}>
            <IconChevronLeft size={17} />
        </button>
        <span>{label} {page + 1} de {pages}</span>
        <button type="button" className="dn-icon-button" aria-label={`${label}: página siguiente`}
            disabled={page === pages - 1} onClick={() => onChange(page + 1)}>
            <IconChevronRight size={17} />
        </button>
    </nav>
);

const PharmacyHeatmap = ({
    items,
    maximum,
    onPick,
    rowTitle = 'Servicio',
    rowPlural = 'Servicios',
    unit = 'pacientes',
    actionLabel = 'Ver tendencia',
}) => {
    const [rowPage, setRowPage] = useState(0);
    const [columnPage, setColumnPage] = useState(0);
    const categories = [...new Set(items.map(({ label }) => label))];
    const medicines = [...new Set(items.map(({ detail }) => detail))];
    const cells = new Map(items.map((item) => [JSON.stringify([item.label, item.detail]), item]));
    const columns = medicines.slice(columnPage * COLUMNS_PER_PAGE, (columnPage + 1) * COLUMNS_PER_PAGE);
    const rows = categories.slice(rowPage * ROWS_PER_PAGE, (rowPage + 1) * ROWS_PER_PAGE);

    return (
        <div className="dn-pharmacy-service-chart dn-pharmacy-heatmap">
            <div className="dn-pharmacy-heatmap-legend">
                <span>Frecuencia y valor por cruce</span>
                <span className="dn-pharmacy-heatmap-scale" aria-label={`Escala de frecuencia de 0 a ${maximum} ${unit}`}>
                    <span>0</span><i aria-hidden="true" /><span>{maximum}</span>
                </span>
            </div>
            <table aria-label={`Mapa de calor de ${rowPlural.toLowerCase()} por medicamento`}>
                <thead>
                    <tr><th scope="col">{rowTitle}</th>{columns.map((name) => <th key={name} scope="col">{name}</th>)}</tr>
                </thead>
                <tbody>
                    {rows.map((category) => (
                        <tr key={category}>
                            <th scope="row">{category}</th>
                            {columns.map((medicine) => {
                                const item = cells.get(JSON.stringify([category, medicine]));
                                const frequency = item?.frequency ?? item?.count;
                                const value = item?.value == null ? 'Sin costo registrado' : currency.format(item.value);
                                const intensity = (frequency || 0) / maximum;
                                return (
                                    <td key={medicine}>
                                        {item === undefined ? (
                                            <span className="dn-pharmacy-heatmap-missing" aria-label="Sin dato publicado">—</span>
                                        ) : (
                                            <button type="button"
                                                style={{ '--dn-heat': `${Math.round(intensity * 100)}%` }}
                                                className={intensity >= .82 ? 'strong' : undefined}
                                                aria-label={`${category}, ${medicine}, frecuencia ${frequency}, valor ${value}. ${actionLabel}`}
                                                onClick={() => onPick(category, medicine)}>
                                                <strong>{frequency.toLocaleString('es-EC')}</strong>
                                                <small>{value}</small>
                                            </button>
                                        )}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="dn-pharmacy-heatmap-pages">
                <HeatmapPage label={rowPlural} page={rowPage} pages={Math.ceil(categories.length / ROWS_PER_PAGE)} onChange={setRowPage} />
                <HeatmapPage label="Medicamentos" page={columnPage} pages={Math.ceil(medicines.length / COLUMNS_PER_PAGE)} onChange={setColumnPage} />
            </div>
        </div>
    );
};

export default PharmacyHeatmap;
