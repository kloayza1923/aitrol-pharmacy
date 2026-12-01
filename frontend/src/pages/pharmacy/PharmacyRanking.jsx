import { useState } from 'react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

const PAGE_SIZE = 5;
const integer = new Intl.NumberFormat('es-EC');
const currency = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' });

const PharmacyRanking = ({ items, scaleMax, context = 'both' }) => {
    const [page, setPage] = useState(0);
    const pageCount = Math.ceil(items.length / PAGE_SIZE);
    const currentPage = Math.min(page, Math.max(0, pageCount - 1));
    const start = currentPage * PAGE_SIZE;
    const max = scaleMax ?? items.reduce((value, item) => Math.max(value, item.frequency ?? item.count ?? 0), 1);
    return (
        <>
            <ol className="dn-pharmacy-ranking" start={start + 1}>
                {items.slice(start, start + PAGE_SIZE).map((item) => (
                    <li key={JSON.stringify([item.label, item.detail])}>
                        <div>
                            <strong>{context === 'service' ? item.label : item.detail || item.label}</strong>
                            <span className="dn-pharmacy-ranking-metrics">
                                <b>Frecuencia: {integer.format(item.frequency ?? item.count)}</b>
                                <small>Valor: {item.value == null ? 'Sin costo registrado' : currency.format(item.value)}</small>
                            </span>
                        </div>
                        {context === 'both' && item.detail && <small>{item.label}</small>}
                        <div className="dn-pharmacy-bar" aria-hidden="true">
                            <span style={{ width: `${(item.frequency ?? item.count) / max * 100}%` }} />
                        </div>
                    </li>
                ))}
            </ol>
            {pageCount > 1 && (
                <nav className="dn-pharmacy-pagination" aria-label="Paginación del gráfico">
                    <button type="button" className="dn-icon-button" aria-label="Página anterior"
                        disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>
                        <IconChevronLeft size={18} />
                    </button>
                    <span role="status">Página {currentPage + 1} de {pageCount}</span>
                    <button type="button" className="dn-icon-button" aria-label="Página siguiente"
                        disabled={currentPage === pageCount - 1} onClick={() => setPage(currentPage + 1)}>
                        <IconChevronRight size={18} />
                    </button>
                </nav>
            )}
        </>
    );
};

export default PharmacyRanking;
