import { useState } from 'react';
import { IconChartBar, IconChartDots } from '@tabler/icons-react';
import PharmacyChartChoice from './PharmacyChartChoice';
import PharmacyDoctorScatter from './PharmacyDoctorScatter';
import PharmacyRanking from './PharmacyRanking';
import { chartOptions } from './pharmacyChartOptions';
import './pharmacyChartViews.css';

const PharmacyDoctorAnalysis = ({ items, activity }) => {
    const [doctor, setDoctor] = useState('');
    const [view, setView] = useState(activity.length ? 'scatter' : 'bars');
    const options = chartOptions([...activity, ...items], 'label');
    const ranking = doctor ? items.filter(({ label }) => label === doctor) : items;

    return (
        <>
            {options.length > 0 && (
                <div className="dn-pharmacy-single-filter">
                    <PharmacyChartChoice label="Médico" allLabel="Todos los médicos" options={options}
                        value={doctor} onChange={setDoctor} />
                </div>
            )}
            {options.length > 0 && (
                <div className="dn-pharmacy-source dn-pharmacy-views" role="group" aria-label="Vista del gráfico">
                    <button type="button" disabled={!activity.length}
                        aria-pressed={view === 'scatter'} onClick={() => setView('scatter')}>
                        <IconChartDots size={17} /> Dispersión
                    </button>
                    <button type="button" aria-pressed={view === 'bars'} onClick={() => setView('bars')}>
                        <IconChartBar size={17} /> Barras por medicamento
                    </button>
                </div>
            )}
            {view === 'scatter' ? (
                <PharmacyDoctorScatter items={activity} highlightLabel={doctor} />
            ) : ranking.length ? (
                <PharmacyRanking key={doctor} items={ranking} context={doctor ? 'medication' : 'both'} />
            ) : (
                <p className="dn-pharmacy-empty">Sin datos publicados para esta selección.</p>
            )}
        </>
    );
};

export default PharmacyDoctorAnalysis;
