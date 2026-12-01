import { Navigate, Route, Routes } from 'react-router-dom';
import PharmacyDashboard from './pages/pharmacy/PharmacyDashboard';
import PharmacyDispatchPage from './pages/pharmacy/PharmacyDispatchPage';
import PharmacyKardex from './pages/pharmacy/PharmacyKardex';
import PharmacyPrescriptionsPage from './pages/pharmacy/PharmacyPrescriptionsPage';
import PharmacyProfile from './pages/pharmacy/PharmacyProfile';

const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/pharmacy?modo=demo" replace />} />
    <Route path="/pharmacy" element={<PharmacyDashboard />} />
    <Route path="/pharmacy/prescriptions" element={<PharmacyPrescriptionsPage />} />
    <Route path="/pharmacy/dispatches" element={<PharmacyDispatchPage />} />
    <Route path="/pharmacy/kardex" element={<PharmacyKardex />} />
    <Route path="/profile" element={<PharmacyProfile />} />
    <Route path="/change-password" element={<Navigate to="/profile" replace />} />
    <Route path="*" element={<Navigate to="/pharmacy?modo=demo" replace />} />
  </Routes>
);

export default App;
