import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  IconBuildingStore, IconChartHistogram, IconClipboardList, IconMenu2,
  IconPill, IconReportAnalytics, IconUserCircle, IconX,
} from '@tabler/icons-react';

const links = [
  ['/pharmacy', 'Indicadores', IconChartHistogram],
  ['/pharmacy/prescriptions', 'Análisis de despachos', IconReportAnalytics],
  ['/pharmacy/dispatches', 'Despacho', IconClipboardList],
  ['/pharmacy/kardex', 'Kardex', IconPill],
  ['/profile', 'Perfil', IconUserCircle],
];

const DashboardLayout = ({ children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <aside className={`app-sidebar ${open ? 'open' : ''}`}>
        <div className="app-brand"><IconBuildingStore size={30} /><span>AITROL <b>Pharmacy</b></span></div>
        <button type="button" className="app-close" aria-label="Cerrar menú" onClick={() => setOpen(false)}><IconX /></button>
        <nav aria-label="Navegación principal">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === '/pharmacy'} onClick={() => setOpen(false)}>
              <Icon size={20} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <footer><strong>Gestión farmacéutica</strong><small>farmacia.aitrol.app</small></footer>
      </aside>
      {open && <button className="app-backdrop" type="button" aria-label="Cerrar menú" onClick={() => setOpen(false)} />}
      <div className="app-content">
        <header className="app-header">
          <button type="button" className="app-menu" aria-label="Abrir menú" onClick={() => setOpen(true)}><IconMenu2 /></button>
          <div><span>AITROL Pharmacy</span><small>Operación e inteligencia farmacéutica</small></div>
          <NavLink to="/profile" className="app-user"><IconUserCircle size={21} /> Equipo Siegfried</NavLink>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
