import { useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { pharmacyDispatchApi, pharmacyError } from '../../api/pharmacyDispatch.api';
import {
    OperationPages, OperationStatus, PharmacyCatalogPicker, operationDate, quantityFormat, useOperationPanel, usePharmacyOperations,
} from './PharmacyOperationsControls';
import PharmacyReportMode from './PharmacyReportMode';
import { getDemoDispatches } from './pharmacyDemo';
import { usePharmacyMode } from './usePharmacyReport';
import './pharmacy.css';
import './pharmacyOperations.css';

const statuses = {
    pending: 'Pendiente', partial: 'Entrega parcial', complete: 'Completo',
    incomplete: 'Cerrado con faltantes', cancelled: 'Receta anulada',
};
const canDispense = (row) => row.status === 'pending' || row.status === 'partial';
const showQuantity = (value) => quantityFormat.format(Number(value));

const buildDemoPdf = async (row) => {
    const { jsPDF } = await import('jspdf');
    const document = new jsPDF();
    document.setFontSize(17);
    document.text('AITROL Farmacia · DEMOSTRACIÓN', 18, 24);
    document.setFontSize(11);
    document.text([
        `Receta de ejemplo #${row.id}`,
        `Paciente: ${row.patient}`,
        `Médico: ${row.doctor}`,
        '',
        ...row.items.map((item) => `${item.medication} · Cantidad prescrita: ${showQuantity(item.prescribed)}`),
    ], 18, 38);
    return document.output('blob');
};

const DispenseForm = ({ row, onSaved, onClose }) => {
    const [quantities, setQuantities] = useState({});
    const [products, setProducts] = useState({});
    const [close, setClose] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const editable = canDispense(row);
    const panel = useOperationPanel();
    const submit = async (event) => {
        event.preventDefault();
        setError('');
        const items = row.items.filter((item) => Number(quantities[item.item_id]) > 0).map((item) => ({
            item_id: item.item_id, medicine_id: item.medicine_id || products[item.item_id]?.id,
            quantity: quantities[item.item_id],
        }));
        if (items.some((item) => !item.medicine_id)) {
            setError('Vincula la presentación exacta de cada medicamento que vas a entregar.');
            return;
        }
        if (!items.length && !close) {
            setError('Indica la cantidad que vas a entregar.');
            return;
        }
        setBusy(true);
        try {
            await pharmacyDispatchApi.dispense(row.id, { version: row.version, items, close });
            onSaved();
        } catch (failure) {
            setError(pharmacyError(failure, 'No se pudo guardar el despacho.'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section className="dn-panel dn-page-panel dn-pharmacy-operation" ref={panel} tabIndex={-1} aria-label={`Detalle de receta ${row.id}`}>
            <h2>Receta #{row.id} · {row.patient}</h2>
            {error && <div className="dn-payments-error" role="alert">{error}</div>}
            <form className="dn-pharmacy-operation-body" onSubmit={submit}>
                <div className="dn-pharmacy-operation-scroll">
                    <table className="dn-pharmacy-operations-table">
                        <thead><tr>
                            <th scope="col">Medicamento</th><th scope="col">Prescrito</th><th scope="col">Entregado</th>
                            <th scope="col">{row.status === 'incomplete' ? 'Faltante' : 'Pendiente'}</th>
                            {editable && <th scope="col">Entregar ahora</th>}
                        </tr></thead>
                        <tbody>{row.items.map((item) => (
                            <tr key={item.item_id}>
                                <th scope="row">
                                    {item.medication}<small>{[item.dosage, item.frequency, item.duration, item.instructions].filter(Boolean).join(' · ')}</small>
                                    {editable && Number(item.pending) > 0 && !item.medicine_id && (
                                        <PharmacyCatalogPicker label="Vincular presentación exacta" onSelect={(medicine) =>
                                            setProducts((current) => ({ ...current, [item.item_id]: medicine }))} />
                                    )}
                                </th>
                                <td>{showQuantity(item.prescribed)}</td><td>{showQuantity(item.dispensed)}</td><td>{showQuantity(item.pending)}</td>
                                {editable && (
                                    <td><input aria-label={`Entregar ahora ${item.medication}`} type="number" min={0} max={item.pending}
                                        step="0.001" inputMode="decimal" disabled={busy || Number(item.pending) === 0}
                                        value={quantities[item.item_id] || ''} placeholder="0" onChange={(event) =>
                                            setQuantities((current) => ({ ...current, [item.item_id]: event.target.value }))} /></td>
                                )}
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
                {editable && (
                    <label><input type="checkbox" checked={close} onChange={(event) => setClose(event.target.checked)} disabled={busy} />
                        {' '}Cerrar aunque queden cantidades sin entregar
                    </label>
                )}
                <div className="dn-page-actions-inline">
                    <button type="button" className="dn-page-button ghost" onClick={onClose} disabled={busy}>Cerrar</button>
                    {editable && <button type="submit" className="dn-page-button" disabled={busy}>{busy ? 'Guardando…' : 'Confirmar despacho'}</button>}
                </div>
            </form>
        </section>
    );
};

const PharmacyDispatchPage = () => {
    const { demo, setDemo } = usePharmacyMode();
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [term, setTerm] = useState('');
    const [offset, setOffset] = useState(0);
    const [selected, setSelected] = useState(null);
    const [feedback, setFeedback] = useState(null);
    const [pdfId, setPdfId] = useState(null);
    const report = usePharmacyOperations(demo ? getDemoDispatches : pharmacyDispatchApi.list, { status: filter, search: term, offset, demo });

    const changeFilter = (next) => {
        setFilter(next);
        setOffset(0);
        setSelected(null);
    };
    const openPdf = async (row) => {
        setPdfId(row.id);
        setFeedback(null);
        try {
            const blob = demo ? await buildDemoPdf(row) : await pharmacyDispatchApi.pdf(row.id);
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = demo ? `receta-demo-${row.id}.pdf` : `receta-${row.id}.pdf`;
            anchor.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 30000);
        } catch (failure) {
            setFeedback({ error: true, message: pharmacyError(failure, 'No se pudo descargar la receta.') });
        } finally {
            setPdfId(null);
        }
    };

    return (
        <DashboardLayout>
            <div className="dn-dashboard dn-pharmacy">
                <section className="dn-page-head">
                    <div><h1>Despacho de medicamentos</h1><p>Recetas enviadas a esta farmacia.</p></div>
                    <Link className="dn-page-button ghost" to={demo ? "/pharmacy/kardex?modo=demo" : "/pharmacy/kardex"}>Kardex de medicamentos</Link>
                </section>
                <PharmacyReportMode demo={demo} setDemo={(value) => {
                    setDemo(value); setOffset(0); setSelected(null); setFeedback(null);
                }} />
                <section className="dn-panel dn-page-panel dn-pharmacy-operation">
                    <form className="dn-pharmacy-operation-filters" onSubmit={(event) => {
                        event.preventDefault();
                        setTerm(search.trim());
                        setOffset(0);
                        setSelected(null);
                    }}>
                        <label className="dn-pharmacy-field"><span>Paciente o número de receta</span>
                            <input type="search" maxLength={120} value={search} onChange={(event) => setSearch(event.target.value)} />
                        </label>
                        <button type="submit" className="dn-page-button">Buscar</button>
                        <label className="dn-pharmacy-field"><span>Estado</span>
                            <select value={filter} onChange={(event) => changeFilter(event.target.value)}>
                                <option value="all">Todas las recetas</option>
                                <option value="differences">Prescripciones con diferencias</option>
                                {Object.entries(statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                            </select>
                        </label>
                        <button type="button" className="dn-page-button ghost" onClick={() => { setSelected(null); report.refresh(); }}>Actualizar</button>
                    </form>
                    {feedback && (
                        <div className={feedback.error ? 'dn-payments-error' : 'dn-payments-success'} role={feedback.error ? 'alert' : 'status'}>
                            {feedback.message}
                        </div>
                    )}
                    <OperationStatus report={report} empty="No hay recetas para esta selección." />
                    {report.data?.items.length > 0 && (
                        <div className="dn-pharmacy-operation-scroll">
                            <table className="dn-pharmacy-operations-table">
                                <thead><tr>
                                    <th scope="col">Receta</th><th scope="col">Paciente</th><th scope="col">Médico</th>
                                    <th scope="col">Estado</th><th scope="col">Servicios</th><th scope="col">Acciones</th>
                                </tr></thead>
                                <tbody>{report.data.items.map((row) => (
                                    <tr key={row.id}>
                                        <th scope="row">#{row.id}<small>{operationDate(row.created_at)}</small></th>
                                        <td>{row.patient}</td><td>{row.doctor}</td><td>{statuses[row.status]}</td>
                                        <td>{row.services.join(' · ')}</td>
                                        <td><div className="dn-page-actions-inline">
                                            <button type="button" className="dn-page-button ghost" disabled={pdfId !== null} onClick={() => openPdf(row)}>
                                                {pdfId === row.id ? 'Descargando…' : 'PDF receta'}
                                            </button>
                                            <button type="button" className="dn-page-button" onClick={() => setSelected({ ...row, demo })}>
                                                {canDispense(row) ? 'Despachar' : 'Ver detalle'}
                                            </button>
                                        </div></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    )}
                    <OperationPages report={report} offset={offset} onChange={(value) => { setSelected(null); setOffset(value); }} />
                </section>
                {selected?.demo === demo && (
                    <DispenseForm key={`${selected.id}:${selected.version}`} row={selected} onClose={() => setSelected(null)} onSaved={() => {
                        setSelected(null);
                        setFeedback({ message: 'Despacho registrado. El kardex está actualizado.' });
                        report.refresh();
                    }} />
                )}
            </div>
        </DashboardLayout>
    );
};

export default PharmacyDispatchPage;
