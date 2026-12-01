import { useState } from 'react';
import { IconChartBar, IconChartLine, IconGridDots } from '@tabler/icons-react';
import PharmacyChartChoice from './PharmacyChartChoice';
import PharmacyRanking from './PharmacyRanking';
import PharmacyServiceHeatmap from './PharmacyServiceHeatmap';
import PharmacyServiceTrend from './PharmacyServiceTrend';
import { chartOptions } from './pharmacyChartOptions';
import './pharmacyExplorer.css';

const demoService = 'Laboratorio · Hemograma';
const views = [
    ['trend', 'Tendencia', IconChartLine],
    ['heatmap', 'Mapa de calor', IconGridDots],
    ['bars', 'Barras', IconChartBar],
];

const PharmacyServiceExplorer = ({ items, demo, month, active, onTryDemo }) => {
    const [service, setService] = useState(demo ? demoService : '');
    const [medication, setMedication] = useState('');
    const [view, setView] = useState('trend');
    const availableMedications = items.filter((item) => !service || item.label === service);
    const results = availableMedications.filter((item) => !medication || item.detail === medication);
    const selected = service && medication ? results[0] : null;
    const maxFrequency = items.reduce((maximum, item) => Math.max(maximum, item.frequency ?? item.count ?? 0), 1);
    const tickSize = Math.max(5, Math.ceil(maxFrequency / 20) * 5);
    const filterKey = JSON.stringify([service, medication]);

    const changeService = (value) => {
        if (medication && value && !items.some((item) => item.label === value && item.detail === medication)) {
            setMedication('');
        }
        setService(value);
    };

    return (
        <div className="dn-pharmacy-explorer">
            {items.length > 0 && (
                <>
                    <div className="dn-pharmacy-explorer-filters">
                        <PharmacyChartChoice label="Servicio" allLabel="Todos los servicios" options={chartOptions(items, 'label')}
                            value={service} onChange={changeService} />
                        <PharmacyChartChoice label="Medicamento" allLabel="Todos los medicamentos" options={chartOptions(availableMedications, 'detail')}
                            value={medication} onChange={setMedication} />
                    </div>
                    <div className="dn-pharmacy-source dn-pharmacy-views" role="group" aria-label="Vista del gráfico">
                        {views.map(([key, label, Icon]) => (
                            <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>
                                <Icon size={17} /> {label}
                            </button>
                        ))}
                    </div>
                </>
            )}
            {view === 'trend' && active && (
                <PharmacyServiceTrend key={filterKey} demo={demo} month={month} service={service} medication={medication} />
            )}
            {view === 'heatmap' && results.length > 0 && (
                <PharmacyServiceHeatmap key={filterKey} items={results} maximum={tickSize * 4}
                    onPick={(nextService, nextMedicine) => {
                        setService(nextService);
                        setMedication(nextMedicine);
                        setView('trend');
                    }} />
            )}
            {view === 'bars' && results.length > 0 && (
                <figure className="dn-pharmacy-service-chart">
                    <figcaption>
                        <strong>Unidades y valor por cruce</strong>
                        <span role="status">
                            {selected
                                ? `${(selected.frequency ?? selected.count).toLocaleString('es-EC')} unidades`
                                : `${results.length} ${results.length === 1 ? 'cruce disponible' : 'cruces disponibles'}`}
                        </span>
                    </figcaption>
                    <div className="dn-pharmacy-chart-scale" aria-hidden="true">
                        {[0, 1, 2, 3, 4].map((tick) => <span key={tick}>{(tick * tickSize).toLocaleString('es-EC')}</span>)}
                    </div>
                    <PharmacyRanking
                        key={filterKey}
                        items={results}
                        context={medication ? 'service' : service ? 'medication' : 'both'}
                        scaleMax={tickSize * 4}
                    />
                </figure>
            )}
            {items.length === 0 && !demo && (
                <>
                    <p className="dn-pharmacy-empty">Sin cruces con al menos 5 pacientes en el mes seleccionado.</p>
                    <button type="button" className="dn-page-button" onClick={onTryDemo}>Probar con ejemplos</button>
                </>
            )}
        </div>
    );
};

export default PharmacyServiceExplorer;
