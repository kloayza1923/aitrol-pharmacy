import { useState } from 'react';
import { IconChartBar, IconChartLine, IconGridDots } from '@tabler/icons-react';
import PharmacyChartChoice from './PharmacyChartChoice';
import PharmacyRanking from './PharmacyRanking';
import PharmacyHeatmap from './PharmacyServiceHeatmap';
import PharmacyServiceTrend from './PharmacyServiceTrend';
import PharmacySpecialtyProfit from './PharmacySpecialtyProfit';
import { chartOptions } from './pharmacyChartOptions';

const labels = {
    zone: { row: 'Zona del consultorio', rows: 'Zonas', all: 'Todas las zonas' },
    diagnosis: { row: 'Grupo de diagnóstico', rows: 'Grupos de diagnóstico', all: 'Todos los grupos' },
    specialty: { row: 'Especialidad', rows: 'Especialidades', all: 'Todas las especialidades' },
};

const PharmacyMatrixAnalysis = ({ dimension, items, demo, month, active }) => {
    const { row, rows, all } = labels[dimension];
    const hasTrend = dimension === 'specialty';
    const [category, setCategory] = useState('');
    const [medication, setMedication] = useState('');
    const [view, setView] = useState(hasTrend ? 'trend' : 'heatmap');
    const eligible = items.filter((item) => !category || item.label === category);
    const results = eligible.filter((item) => !medication || item.detail === medication);
    const maximum = items.reduce((max, item) => Math.max(max, item.frequency ?? item.count ?? 0), 1);
    const key = JSON.stringify([category, medication]);

    const changeCategory = (next) => {
        if (next && medication && !items.some((item) => item.label === next && item.detail === medication)) {
            setMedication('');
        }
        setCategory(next);
    };

    return (
        <>
            <div className="dn-pharmacy-explorer-filters">
                <PharmacyChartChoice label={row} allLabel={all} options={chartOptions(items, 'label')}
                    value={category} onChange={changeCategory} />
                <PharmacyChartChoice label="Medicamento" allLabel="Todos los medicamentos" options={chartOptions(eligible, 'detail')}
                    value={medication} onChange={setMedication} />
            </div>
            <div className="dn-pharmacy-source dn-pharmacy-views" role="group" aria-label="Vista del gráfico">
                {hasTrend && (
                    <button type="button" aria-pressed={view === 'trend'} onClick={() => setView('trend')}>
                        <IconChartLine size={17} /> Tendencia
                    </button>
                )}
                <button type="button" aria-pressed={view === 'heatmap'} onClick={() => setView('heatmap')}>
                    <IconGridDots size={17} /> Mapa de calor
                </button>
                <button type="button" aria-pressed={view === 'bars'} onClick={() => setView('bars')}>
                    <IconChartBar size={17} /> Barras
                </button>
            </div>
            {hasTrend && (
                <PharmacySpecialtyProfit demo={demo} defaultPeriod={month} medication={medication}
                    active={active && !category} visible={!category} />
            )}
            {view === 'trend' && active && (
                <PharmacyServiceTrend key={key} demo={demo} month={month} specialty={category} medication={medication} />
            )}
            {view !== 'trend' && results.length === 0 && (
                <p className="dn-pharmacy-empty">Sin datos suficientes para esta selección.</p>
            )}
            {view === 'heatmap' && results.length > 0 && (
                <PharmacyHeatmap key={key} items={results} maximum={maximum}
                    rowTitle={row} rowPlural={rows} unit="unidades entregadas" actionLabel="Filtrar cruce"
                    onPick={(nextCategory, nextMedication) => {
                        setCategory(nextCategory);
                        setMedication(nextMedication);
                    }} />
            )}
            {view === 'bars' && results.length > 0 && (
                <PharmacyRanking key={key} items={results} scaleMax={maximum}
                    context={medication ? 'service' : category ? 'medication' : 'both'} />
            )}
        </>
    );
};

export default PharmacyMatrixAnalysis;
