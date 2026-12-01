import { useEffect, useRef, useState } from 'react';
import { medicinesApi } from '../../api/medicines.api';

export const quantityFormat = new Intl.NumberFormat('es-EC', { maximumFractionDigits: 3 });
const dateFormat = new Intl.DateTimeFormat('es-EC', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Guayaquil',
});
export const operationDate = (value) => dateFormat.format(new Date(value));

export const usePharmacyOperations = (load, params, enabled = true) => {
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const query = JSON.stringify(params);
    const key = JSON.stringify([query, attempt]);
    useEffect(() => {
        if (!enabled) return;
        const controller = new AbortController();
        load(JSON.parse(query), controller.signal).then((data) => {
            if (!controller.signal.aborted) setResult({ key, data });
        }).catch(() => {
            if (!controller.signal.aborted) setResult({ key, error: true });
        });
        return () => controller.abort();
    }, [enabled, key, load, query]);
    const current = result?.key === key ? result : null;
    return { ...current, loading: enabled && !current, refresh: () => setAttempt((value) => value + 1) };
};

export const OperationStatus = ({ report, empty }) => {
    if (report.loading) return <p role="status">Cargando…</p>;
    if (report.error) return (
        <div className="dn-payments-error" role="alert">
            No se pudieron cargar los datos.{' '}
            <button type="button" onClick={report.refresh}>Reintentar</button>
        </div>
    );
    return report.data?.items.length === 0 && <p className="dn-pharmacy-empty">{empty}</p>;
};

export const OperationPages = ({ report, offset, onChange }) => (offset > 0 || report.data?.has_more) && (
    <div className="dn-pharmacy-pagination">
        <button className="dn-page-button ghost" type="button" disabled={offset === 0} onClick={() => onChange(offset - 30)}>Anterior</button>
        <span>Página {offset / 30 + 1}</span>
        <button className="dn-page-button ghost" type="button" disabled={!report.data?.has_more} onClick={() => onChange(offset + 30)}>Siguiente</button>
    </div>
);

export const PharmacyCatalogPicker = ({ onSelect, label = 'Medicamento del catálogo' }) => {
    const [search, setSearch] = useState('');
    const [result, setResult] = useState(null);
    const term = search.trim();

    useEffect(() => {
        if (term.length < 2) return;
        let active = true;
        const delay = window.setTimeout(() => {
            medicinesApi.list({ search: term, tipoItem: 'MEDICAMENTO', pageSize: 15 })
                .then(({ items }) => { if (active) setResult({ term, items }); })
                .catch(() => { if (active) setResult({ term, error: true }); });
        }, 250);
        return () => {
            active = false;
            window.clearTimeout(delay);
        };
    }, [term]);

    const matching = term.length >= 2 && result?.term === term ? result : null;

    return (
        <div className="dn-pharmacy-field">
            <label className="dn-pharmacy-field">
                <span>{label}</span>
                <input type="search" value={search} onChange={(event) => {
                    setSearch(event.target.value);
                    onSelect(null);
                }} placeholder="Nombre o código" />
            </label>
            {matching?.items?.length > 0 && (
                <select defaultValue="" aria-label="Seleccionar una presentación del catálogo" onChange={(event) => {
                    onSelect(matching.items.find(({ id }) => String(id) === event.target.value) || null);
                }}>
                    <option value="">Selecciona una presentación</option>
                    {matching.items.map((item) => <option key={item.id} value={item.id}>{item.nombre} · {item.codigo}</option>)}
                </select>
            )}
            {matching?.error && <small role="alert">No se pudo consultar el catálogo.</small>}
            {matching?.items?.length === 0 && <small>Sin coincidencias.</small>}
        </div>
    );
};


export const useOperationPanel = () => {
    const panel = useRef(null);
    useEffect(() => {
        panel.current?.focus();
    }, []);
    return panel;
};
