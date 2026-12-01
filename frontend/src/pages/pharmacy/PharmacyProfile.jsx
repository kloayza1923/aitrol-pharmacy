import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconCurrencyDollar, IconDeviceFloppy, IconLock, IconUserCircle } from '@tabler/icons-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { pharmacyApi } from '../../api/pharmacy.api';
import { getUserDisplayName } from '../../config/rbac.config';
import { useAuth } from '../../hooks/useAuth';
import './pharmacy.css';

const PharmacyProfile = () => {
    const { user } = useAuth();
    const [profitMargin, setProfitMargin] = useState('15');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        let active = true;
        pharmacyApi.getProfile()
            .then((profile) => {
                if (active) setProfitMargin(String(profile.porcentaje_ganancia));
            })
            .catch(() => {
                if (active) setMessage({ type: 'error', text: 'No se pudo cargar el porcentaje de ganancia.' });
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
    }, []);

    const saveProfitMargin = async (event) => {
        event.preventDefault();
        const value = Number(profitMargin);
        if (!Number.isFinite(value) || value < 0 || value > 100) {
            setMessage({ type: 'error', text: 'Ingresa un porcentaje entre 0 y 100.' });
            return;
        }
        try {
            setSaving(true);
            setMessage(null);
            const profile = await pharmacyApi.updateProfile(value);
            setProfitMargin(String(profile.porcentaje_ganancia));
            setMessage({ type: 'success', text: 'Porcentaje de ganancia actualizado.' });
        } catch {
            setMessage({ type: 'error', text: 'No se pudo guardar el porcentaje de ganancia.' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout>
            <div className="dn-dashboard dn-pharmacy">
                <section className="dn-page-head"><h1>Perfil farmacéutico</h1></section>
                <section className="dn-panel dn-pharmacy-profile">
                    <h2><IconUserCircle size={24} /> {getUserDisplayName(user)}</h2>
                    <dl className="dn-pharmacy-info">
                        <div><dt>Correo</dt><dd>{user?.email}</dd></div>
                        <div><dt>Rol</dt><dd>Farmacia</dd></div>
                    </dl>
                    <form className="dn-pharmacy-commercial" onSubmit={saveProfitMargin}>
                        <div>
                            <h3><IconCurrencyDollar size={20} /> Configuración comercial</h3>
                            <p>Este porcentaje se aplica al costo del laboratorio para calcular el precio de venta.</p>
                        </div>
                        <label className="dn-pharmacy-field">
                            <span>Porcentaje de ganancia</span>
                            <div className="dn-pharmacy-percent-input">
                                <input type="number" min="0" max="100" step="0.01" required
                                    value={profitMargin} disabled={loading || saving}
                                    onChange={(event) => setProfitMargin(event.target.value)} />
                                <span aria-hidden="true">%</span>
                            </div>
                        </label>
                        <button type="submit" className="dn-page-button" disabled={loading || saving}>
                            <IconDeviceFloppy size={17} /> {saving ? 'Guardando…' : 'Guardar porcentaje'}
                        </button>
                    </form>
                    {message && <p className={`dn-pharmacy-profile-message ${message.type}`} role="status">{message.text}</p>}
                    <Link className="dn-page-button" to="/change-password">
                        <IconLock size={17} /> Cambiar contraseña
                    </Link>
                </section>
            </div>
        </DashboardLayout>
    );
};

export default PharmacyProfile;
