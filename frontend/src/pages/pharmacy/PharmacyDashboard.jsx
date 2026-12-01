import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    IconCalendarEvent,
    IconCertificate,
    IconChartBar,
    IconFlask,
    IconMapPin,
    IconMedicineSyrup,
    IconReportMedical,
    IconStethoscope,
    IconUsers,
} from '@tabler/icons-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import PharmacyAgeDistribution from './PharmacyAgeDistribution';
import PharmacyDoctorAnalysis from './PharmacyDoctorAnalysis';
import PharmacyMatrixAnalysis from './PharmacyMatrixAnalysis';
import PharmacyRanking from './PharmacyRanking';
import PharmacyReportMode from './PharmacyReportMode';
import PharmacyServiceExplorer from './PharmacyServiceExplorer';
import { pharmacyDemoEndMonth, pharmacyDemoIndicators } from './pharmacyDemo';
import { currentPharmacyMonth, usePharmacyMode, usePharmacyReport } from './usePharmacyReport';
import './pharmacy.css';

const indicators = [
    ['service', 'Medicamentos por servicios', IconFlask],
    ['demand', 'Demanda de medicamentos', IconMedicineSyrup],
    ['zone', 'Medicamentos por zona del consultorio', IconMapPin],
    ['doctor', 'Medicamentos por médico', IconStethoscope],
    ['specialty', 'Medicamentos por especialidad', IconCertificate],
    ['age', 'Medicamentos por edad del paciente', IconUsers],
    ['diagnosis', 'Medicamentos por grupo de diagnóstico', IconReportMedical],
];

const tabId = (dimension) => `dn-pharmacy-tab-${dimension}`;
const panelId = (dimension) => `dn-pharmacy-panel-${dimension}`;

const getNextTab = (key, index) => {
    const last = indicators.length - 1;

    switch (key) {
    case 'ArrowLeft': return index === 0 ? last : index - 1;
    case 'ArrowRight': return index === last ? 0 : index + 1;
    case 'Home': return 0;
    case 'End': return last;
    default: return null;
    }
};

const descriptions = {
    service: 'Unidades entregadas y valor de venta por servicio de la cita.',
    demand: 'Unidades entregadas y valor de venta por medicamento.',
    zone: 'Frecuencia y valor por zona del consultorio y medicamento.',
    doctor: 'Recetas con entrega, unidades y valor de venta por médico.',
    specialty: 'Frecuencia y valor de cada medicamento por especialidad de la consulta.',
    age: 'Frecuencia y valor de medicamentos en cada rango de edad.',
    diagnosis: 'Frecuencia y valor por grupo de diagnóstico y medicamento.',
};

const PharmacyDimensionChart = ({ dimension, items, demo, month, active, onTryDemo }) => {
    const ranking = items.filter((item) => item.dimension === dimension);
    if (dimension === 'service') {
        return <PharmacyServiceExplorer items={ranking} demo={demo} month={month} active={active} onTryDemo={onTryDemo} />;
    }
    if (dimension === 'doctor') {
        return <PharmacyDoctorAnalysis items={ranking} activity={items.filter((item) => item.dimension === 'doctor_activity')} />;
    }
    if (dimension === 'age') {
        return <PharmacyAgeDistribution items={ranking} totals={items.filter((item) => item.dimension === 'age_total')} />;
    }
    if (!ranking.length && dimension !== 'specialty') {
        return <p className="dn-pharmacy-empty">Sin datos suficientes en este mes.</p>;
    }
    if (dimension === 'zone' || dimension === 'diagnosis' || dimension === 'specialty') {
        return <PharmacyMatrixAnalysis dimension={dimension} items={ranking} demo={demo} month={month} active={active} />;
    }
    return <PharmacyRanking items={ranking} />;
};

export const PharmacyMonth = ({ month, onChange }) => (
    <label className="dn-pharmacy-field">
        <span><IconCalendarEvent size={17} /> Mes de despacho</span>
        <input type="month" max={currentPharmacyMonth()} min="2000-01" value={month} required
            onChange={(event) => {
                if (event.target.validity.valid) onChange(event.target.value);
            }}
        />
    </label>
);

export const PharmacyReportStatus = ({ report }) => (
    report.loading ? <p role="status">Cargando resultados…</p> : report.error && (
        <div className="dn-payments-error" role="alert">
            No se pudo cargar el análisis.{' '}
            <button type="button" onClick={report.retry}>Reintentar</button>
        </div>
    )
);

const PharmacyDashboard = () => {
    const { demo, setDemo } = usePharmacyMode();
    const report = usePharmacyReport('indicators', !demo);
    const items = demo ? pharmacyDemoIndicators : report.items;
    const [activeDimension, setActiveDimension] = useState('service');

    const navigateTabs = (event, index) => {
        const nextIndex = getNextTab(event.key, index);
        if (nextIndex === null) return;
        event.preventDefault();
        const [nextDimension] = indicators[nextIndex];
        setActiveDimension(nextDimension);
        document.getElementById(tabId(nextDimension))?.focus();
    };

    return (
        <DashboardLayout>
            <div className="dn-dashboard dn-pharmacy">
                <section className="dn-page-head">
                    <div>
                        <h1>Indicadores de despacho</h1>
                        <p>Indicadores basados en los medicamentos entregados por esta farmacia.</p>
                    </div>
                    <Link to={demo ? "/pharmacy/dispatches?modo=demo" : "/pharmacy/dispatches"} className="dn-page-button">
                        <IconChartBar size={18} /> Despacho de medicamentos
                    </Link>
                </section>
                <PharmacyReportMode demo={demo} setDemo={setDemo}>
                    <PharmacyMonth month={report.month} onChange={report.setMonth} />
                    <p>Los indicadores se muestran para grupos de al menos 5 pacientes.</p>
                </PharmacyReportMode>
                {!demo && <PharmacyReportStatus report={report} />}
                {(demo || (!report.loading && !report.error)) && (
                    <div className="dn-pharmacy-analysis">
                        <div className="dn-analytics-tabs dn-pharmacy-analytics-tabs" role="tablist" aria-label="Indicadores de Farmacia">
                            {indicators.map(([dimension, label, Icon], index) => (
                                <button type="button" role="tab" key={dimension}
                                    id={tabId(dimension)} aria-controls={panelId(dimension)}
                                    aria-selected={dimension === activeDimension} tabIndex={dimension === activeDimension ? 0 : -1}
                                    className={dimension === activeDimension ? 'active' : undefined}
                                    onClick={() => setActiveDimension(dimension)}
                                    onKeyDown={(event) => navigateTabs(event, index)}>
                                    <Icon size={18} stroke={1.9} /> <span>{label}</span>
                                </button>
                            ))}
                        </div>
                        {indicators.map(([dimension, label, Icon]) => (
                                <section className="dn-analytics-metric-card dn-analytics-tab-panel dn-pharmacy-metric"
                                    key={dimension} id={panelId(dimension)} role="tabpanel" tabIndex={0}
                                    aria-labelledby={tabId(dimension)} hidden={dimension !== activeDimension}>
                                    <header>
                                        <span className="dn-analytics-metric-icon"><Icon size={22} /></span>
                                        <div>
                                            <h2>{label}</h2>
                                            <p>{descriptions[dimension]}</p>
                                        </div>
                                    </header>
                                    <PharmacyDimensionChart key={demo ? 'demo' : report.month}
                                        dimension={dimension} items={items} demo={demo} month={demo ? pharmacyDemoEndMonth : report.month}
                                        active={dimension === activeDimension} onTryDemo={() => setDemo(true)} />
                                </section>
                        ))}
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

export default PharmacyDashboard;
