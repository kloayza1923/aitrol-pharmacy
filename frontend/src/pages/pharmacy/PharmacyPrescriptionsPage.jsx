import { useState } from 'react';
import { IconSearch } from '@tabler/icons-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { PharmacyMonth, PharmacyReportStatus } from './PharmacyDashboard';
import PharmacyReportMode from './PharmacyReportMode';
import { pharmacyDemoCohorts } from './pharmacyDemo';
import { formatPharmacyMonth, usePharmacyMode, usePharmacyReport } from './usePharmacyReport';
import './pharmacy.css';

const services = [
    ['laboratory', 'Laboratorio'],
    ['imaging', 'Imágenes'],
    ['procedures', 'Procedimientos'],
    ['surgery', 'Cirugías'],
];

const visibleServices = (row) => services
    .filter(([field]) => row[field] !== null)
    .map(([field, label]) => `${label} · ${row[field]}`);

const normalize = (value) => value.trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const options = (rows, field) => [...new Set(rows.map((row) => row[field]))]
    .sort((first, second) => first.localeCompare(second, 'es-EC'));

const SelectFilter = ({ label, value, onChange, values }) => (
    <label className="dn-pharmacy-field">
        <span>{label}</span>
        <select value={value} onChange={(event) => onChange(event.target.value)}>
            <option value="">Todos</option>
            {values.map((option) => <option key={option}>{option}</option>)}
        </select>
    </label>
);

const PharmacyPrescriptionsPage = () => {
    const { demo, setDemo } = usePharmacyMode();
    const report = usePharmacyReport('prescriptions', !demo);
    const items = demo ? pharmacyDemoCohorts : report.items;
    const period = demo ? 'Despachos simulados' : formatPharmacyMonth(report.month);
    const [search, setSearch] = useState('');
    const [insurance, setInsurance] = useState('');
    const [specialty, setSpecialty] = useState('');
    const [teamDoctor, setTeamDoctor] = useState('');
    const query = normalize(search);
    const rows = items.filter((row) => (
        normalize(row.doctor_name).includes(query) || row.doctor_ruc?.includes(query)
    ) && (!insurance || row.insurance === insurance)
        && (!specialty || row.specialty === specialty)
        && (!demo || !teamDoctor || row.doctor_name === teamDoctor));

    const clearFilters = () => {
        setSearch('');
        setInsurance('');
        setSpecialty('');
        setTeamDoctor('');
    };

    const changeMonth = (month) => {
        setInsurance('');
        setSpecialty('');
        report.setMonth(month);
    };

    return (
        <DashboardLayout>
            <div className="dn-dashboard dn-pharmacy">
                <section className="dn-page-head">
                    <div>
                        <h1>Análisis de despachos</h1>
                        <p>Recetas con entrega por médico, especialidad y seguro registrado.</p>
                    </div>
                </section>
                <PharmacyReportMode demo={demo} setDemo={(enabled) => {
                    clearFilters();
                    setDemo(enabled);
                }}>
                    <PharmacyMonth month={report.month} onChange={changeMonth} />
                </PharmacyReportMode>
                <section className="dn-panel dn-pharmacy-filters">
                    <label className="dn-pharmacy-field">
                        <span><IconSearch size={17} /> RUC o nombre del médico</span>
                        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
                    </label>
                    <SelectFilter label="Seguro del paciente" value={insurance} onChange={setInsurance}
                        values={options(items, 'insurance')} />
                    <SelectFilter label="Especialidad del médico" value={specialty} onChange={setSpecialty}
                        values={options(items, 'specialty')} />
                    {demo && <SelectFilter label="Médico de ejemplo" value={teamDoctor} onChange={setTeamDoctor}
                        values={options(items, 'doctor_name')} />}
                </section>
                {!demo && <PharmacyReportStatus report={report} />}
                {(demo || (!report.loading && !report.error)) && (
                    <section className="dn-panel dn-pharmacy-results">
                        <div className="dn-pharmacy-results-head">
                            <h2>{period}</h2>
                            <span>{rows.length} {rows.length === 1 ? 'grupo' : 'grupos'}</span>
                        </div>
                        {rows.length === 0 ? (
                            <p className="dn-pharmacy-empty">{demo
                                ? 'No hay grupos de ejemplo que coincidan con los filtros.'
                                : 'No hay grupos que coincidan con los filtros y tengan al menos 5 pacientes.'}</p>
                        ) : (
                            <div className="dn-pharmacy-table-wrap">
                                <table className="dn-pharmacy-table">
                                    <thead>
                                        <tr>
                                            <th>{demo ? 'Fecha del último despacho' : 'Fecha de envío'}</th><th>RUC médico</th><th>Médico</th>
                                            {demo && <th>Asistente</th>}
                                            <th>Especialidad</th><th>Seguro</th><th>Recetas</th>
                                            <th>Servicios</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row, index) => (
                                            <tr key={JSON.stringify([row.doctor_ruc, row.doctor_name, row.specialty, row.insurance, index])}>
                                                <td>{demo ? (
                                                    <time dateTime={row.last_sent_date}>
                                                        {row.last_sent_date.split('-').reverse().join('/')}
                                                    </time>
                                                ) : period}</td>
                                                <td>{row.doctor_ruc || '—'}</td>
                                                <td><strong>{row.doctor_name}</strong></td>
                                                {demo && <td>{row.assistant_name}</td>}
                                                <td>{row.specialty}</td><td>{row.insurance}</td>
                                                <td>{row.prescriptions}</td>
                                                <td>{visibleServices(row).join(', ') || '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}
            </div>
        </DashboardLayout>
    );
};

export default PharmacyPrescriptionsPage;
