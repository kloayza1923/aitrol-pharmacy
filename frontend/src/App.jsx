import { Navigate, Route, Routes } from 'react-router-dom';
import PharmacyDashboard from './pages/pharmacy/PharmacyDashboard';
import PharmacyDispatchPage from './pages/pharmacy/PharmacyDispatchPage';
import PharmacyKardex from './pages/pharmacy/PharmacyKardex';
import PharmacyPrescriptionsPage from './pages/pharmacy/PharmacyPrescriptionsPage';
import PharmacyProfile from './pages/pharmacy/PharmacyProfile';
import SsoCallbackPage from './pages/auth/SsoCallbackPage';

const RequireSession = ({ children }) => localStorage.getItem('aitrol-pharmacy-token')
  ? children
  : <section className="session-required"><h1>AITROL Pharmacy</h1><p>Abre esta aplicación desde el menú de sistemas de AITROL Express.</p></section>;

const App = () => (
  <Routes>
    <Route path="/" element={localStorage.getItem('aitrol-pharmacy-token') ? <Navigate to="/pharmacy?modo=demo" replace /> : <RequireSession />} />
    <Route path="/sso/callback" element={<SsoCallbackPage />} />
    <Route path="/pharmacy" element={<RequireSession><PharmacyDashboard /></RequireSession>} />
    <Route path="/pharmacy/prescriptions" element={<RequireSession><PharmacyPrescriptionsPage /></RequireSession>} />
    <Route path="/pharmacy/dispatches" element={<RequireSession><PharmacyDispatchPage /></RequireSession>} />
    <Route path="/pharmacy/kardex" element={<RequireSession><PharmacyKardex /></RequireSession>} />
    <Route path="/profile" element={<RequireSession><PharmacyProfile /></RequireSession>} />
    <Route path="/change-password" element={<Navigate to="/profile" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
