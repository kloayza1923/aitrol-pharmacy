import { useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { pharmacyDispatchApi, pharmacyError } from '../../api/pharmacyDispatch.api';
import {
    OperationPages, OperationStatus, PharmacyCatalogPicker, operationDate, quantityFormat, useOperationPanel, usePharmacyOperations,
} from './PharmacyOperationsControls';
import PharmacyReportMode from './PharmacyReportMode';
import { getDemoStock, getDemoStockMovements } from './pharmacyDemo';
import { usePharmacyMode } from './usePharmacyReport';
import './pharmacy.css';
import './pharmacyOperations.css';

const formatQuantity = (value) => quantityFormat.format(Number(value));

const StockEntry = ({ onSaved }) => {
    const [medicine, setMedicine] = useState(null);
    const [quantity, setQuantity] = useState('');
    const [requestId, setRequestId] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        if (!medicine) {
            setError('Selecciona una presentación del catálogo.');
            return;
        }
        const entryId = requestId || window.crypto.randomUUID();
        setRequestId(entryId);
        setBusy(true);
        setError('');
        try {
            await pharmacyDispatchApi.addStock({ medicine_id: medicine.id, quantity, request_id: entryId });
            setQuantity('');
            setRequestId(null);
            onSaved(medicine);
        } catch (failure) {
            setError(pharmacyError(failure, 'No se pudo registrar la entrada.'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <section className="dn-panel dn-page-panel dn-pharmacy-operation">
            <h2>Registrar entrada</h2>
            <form className="dn-pharmacy-operation-filters" onSubmit={submit}>
                <fieldset disabled={busy} className="dn-pharmacy-entry-fields">
                    <PharmacyCatalogPicker onSelect={(product) => { setMedicine(product); setRequestId(null); }} />
                    <label className="dn-pharmacy-field"><span>Unidades que ingresan</span>
                        <input required type="number" min="0.001" max="99999999.999" step="0.001" value={quantity}
                            onChange={(event) => { setQuantity(event.target.value); setRequestId(null); }} />
                    </label>
                    <button className="dn-page-button" type="submit">{busy ? 'Registrando…' : 'Registrar entrada'}</button>
                </fieldset>
            </form>
            {error && <div className="dn-payments-error" role="alert">{error}</div>}
        </section>
    );
};

const MovementHistory = ({ medicine, demo, onClose }) => {
    const [offset, setOffset] = useState(0);
    const panel = useOperationPanel();
    const report = usePharmacyOperations(demo ? getDemoStockMovements : pharmacyDispatchApi.movements, { medicineId: medicine.medicine_id, offset });

    return (
        <section className="dn-panel dn-page-panel dn-pharmacy-operation" ref={panel} tabIndex={-1}>
            <div className="dn-page-actions-inline">
                <h2>Movimientos · {medicine.name}</h2>
                <button type="button" className="dn-page-button ghost" onClick={onClose}>Cerrar</button>
            </div>
            <OperationStatus report={report} empty="Este medicamento aún no tiene movimientos." />
            {report.data?.items.length > 0 && (
                <div className="dn-pharmacy-operation-scroll">
                    <table className="dn-pharmacy-operations-table">
                        <thead><tr><th scope="col">Fecha</th><th scope="col">Movimiento</th><th scope="col">Cantidad</th><th scope="col">Saldo</th></tr></thead>
                        <tbody>{report.data.items.map((item) => (
                            <tr key={item.id}>
                                <th scope="row">{operationDate(item.created_at)}</th>
                                <td>{item.prescription_id ? `Despacho · Receta #${item.prescription_id}` : 'Entrada de inventario'}</td>
                                <td>{Number(item.quantity) > 0 ? '+' : ''}{formatQuantity(item.quantity)}</td>
                                <td>{formatQuantity(item.balance)}</td>
                            </tr>
                        ))}</tbody>
                    </table>
                </div>
            )}
            <OperationPages report={report} offset={offset} onChange={setOffset} />
        </section>
    );
};

const PharmacyKardex = () => {
    const { demo, setDemo } = usePharmacyMode();
    const [search, setSearch] = useState('');
    const [term, setTerm] = useState('');
    const [offset, setOffset] = useState(0);
    const [selected, setSelected] = useState(null);
    const [updated, setUpdated] = useState(0);
    const [notice, setNotice] = useState('');
    const report = usePharmacyOperations(demo ? getDemoStock : pharmacyDispatchApi.stock, { search: term, offset, demo });

    return (
        <DashboardLayout>
            <div className="dn-dashboard dn-pharmacy">
                <section className="dn-page-head">
                    <div><h1>Kardex de medicamentos</h1><p>Entradas, salidas por receta y saldo de cada medicamento.</p></div>
                    <Link to={demo ? "/pharmacy/dispatches?modo=demo" : "/pharmacy/dispatches"} className="dn-page-button ghost">Despacho de medicamentos</Link>
                </section>
                <PharmacyReportMode demo={demo} setDemo={(value) => {
                    setDemo(value); setOffset(0); setSelected(null); setNotice('');
                }} />
                {notice && <div className="dn-payments-success" role="status">{notice}</div>}
                {!demo && <StockEntry onSaved={(item) => {
                    setNotice(`Entrada registrada para ${item.nombre}.`);
                    setSelected({ medicine_id: item.id, name: item.nombre });
                    setUpdated((value) => value + 1);
                    report.refresh();
                }} />}
                <section className="dn-panel dn-page-panel dn-pharmacy-operation">
                    <h2>Existencias</h2>
                    <form className="dn-pharmacy-operation-filters" onSubmit={(event) => {
                        event.preventDefault(); setOffset(0); setTerm(search.trim());
                    }}>
                        <label className="dn-pharmacy-field"><span>Medicamento o código</span>
                            <input type="search" maxLength={120} value={search} onChange={(event) => setSearch(event.target.value)} />
                        </label>
                        <button type="submit" className="dn-page-button">Buscar</button>
                        <button type="button" className="dn-page-button ghost" onClick={() => {
                            report.refresh(); setUpdated((value) => value + 1);
                        }}>Actualizar</button>
                    </form>
                    <OperationStatus report={report} empty="Sin existencias para esta selección. Registra una entrada para comenzar." />
                    {report.data?.items.length > 0 && (
                        <div className="dn-pharmacy-operation-scroll">
                            <table className="dn-pharmacy-operations-table">
                                <thead><tr><th scope="col">Medicamento</th><th scope="col">Código</th><th scope="col">Saldo</th><th scope="col">Acciones</th></tr></thead>
                                <tbody>{report.data.items.map((item) => (
                                    <tr key={item.medicine_id}>
                                        <th scope="row">{item.name}</th><td>{item.code}</td><td>{formatQuantity(item.quantity)}</td>
                                        <td><button type="button" className="dn-page-button ghost" onClick={() => setSelected(item)}>Ver movimientos</button></td>
                                    </tr>
                                ))}</tbody>
                            </table>
                        </div>
                    )}
                    <OperationPages report={report} offset={offset} onChange={setOffset} />
                </section>
                {selected && <MovementHistory key={`${selected.medicine_id}:${updated}`} medicine={selected} demo={demo} onClose={() => setSelected(null)} />}
            </div>
        </DashboardLayout>
    );
};

export default PharmacyKardex;
