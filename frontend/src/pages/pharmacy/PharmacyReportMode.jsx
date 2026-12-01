import { IconDatabase, IconFlask } from '@tabler/icons-react';
import { pharmacyDemoEncounterCount, pharmacyDemoTeams } from './pharmacyDemo';

const PharmacyReportMode = ({ demo, setDemo, children }) => (
    <section className={`dn-panel dn-pharmacy-period${demo ? ' demo' : ''}`}>
        <div className="dn-pharmacy-source" role="group" aria-label="Origen de los datos">
            <button type="button" aria-pressed={!demo} onClick={() => setDemo(false)}>
                <IconDatabase size={18} /> Datos reales
            </button>
            <button type="button" aria-pressed={demo} onClick={() => setDemo(true)}>
                <IconFlask size={18} /> Demostración
            </button>
        </div>
        {demo ? (
            <p className="dn-pharmacy-demo-notice" role="status">
                <strong>{pharmacyDemoEncounterCount} atenciones con despachos simulados.</strong>{' '}
                {pharmacyDemoTeams.length} médicos, {pharmacyDemoTeams.length} asistentes y {pharmacyDemoTeams.length} especialidades ficticias.
            </p>
        ) : children}
    </section>
);

export default PharmacyReportMode;
