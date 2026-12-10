import { useState, useEffect, useCallback } from 'react';
import LoginPage from './pages/LoginPage';
import SociosModule from './components/SociosModule';
import ClasesReservasModule from './components/ClasesReservasModule';
import PagosModule from './components/PagosModule';
import AsistenteWidget from './components/AsistenteWidget';
import { api } from './services/api';
import './App.css';

export default function App() {
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem('gymsystem_token');
    const rol = localStorage.getItem('gymsystem_rol');
    const email = localStorage.getItem('gymsystem_email');
    return token ? { token, rol, email } : null;
  });
  const [tab, setTab] = useState('socios');
  const [rbacStatus, setRbacStatus] = useState('');
  const [stats, setStats] = useState({
    totalSocios: 0,
    sociosActivos: 0,
    totalClases: 0,
    totalReservas: 0,
  });

  const cargarKpis = useCallback(async () => {
    if (!user) return;
    try {
      const [socios, clases, reservas] = await Promise.all([
        api.getSocios(),
        api.getClases(),
        api.getReservas(),
      ]);
      setStats({
        totalSocios: socios.length,
        sociosActivos: socios.filter((s) => s.estado === 'ACTIVO').length,
        totalClases: clases.length,
        totalReservas: reservas.length,
      });
    } catch (_) {
      // Silencioso si aún no cargan
    }
  }, [user]);

  useEffect(() => {
    cargarKpis();
  }, [cargarKpis, tab]);

  const handleLogout = () => {
    localStorage.removeItem('gymsystem_token');
    localStorage.removeItem('gymsystem_rol');
    localStorage.removeItem('gymsystem_email');
    setUser(null);
    setRbacStatus('');
  };

  const probarReporteAdmin = async () => {
    try {
      const data = await api.getReporteAdmin();
      setRbacStatus(`✅ 200 OK: ${data.reporte} (Autorizado como ${data.rol})`);
    } catch (err) {
      setRbacStatus(`⛔ ${err.message}`);
    }
  };

  if (!user) {
    return <LoginPage onLoginSuccess={setUser} />;
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand-box">
            <img
              src="/logo-giova.png"
              alt="Giova Coach"
              className="brand-logo-img"
              onError={(e) => (e.currentTarget.style.display = 'none')}
            />
            <div className="brand-titles">
              <h1>
                GIOVA<span>COACH</span>
              </h1>
              <small>Centro de Alto Rendimiento</small>
            </div>
          </div>

          <nav className="nav-tabs">
            <button
              className={tab === 'socios' ? 'tab active' : 'tab'}
              onClick={() => setTab('socios')}
            >
              Socios y Membresías
            </button>
            <button
              className={tab === 'reservas' ? 'tab active' : 'tab'}
              onClick={() => setTab('reservas')}
            >
              Clases y Reservas
            </button>
            <button
              className={tab === 'pagos' ? 'tab active' : 'tab'}
              onClick={() => setTab('pagos')}
            >
              Pasarela de Pagos
            </button>
          </nav>
        </div>

        <div className="topbar-right">
          <button className="btn-rbac" onClick={probarReporteAdmin}>
            Probar Permiso RBAC
          </button>
          <span className="user-pill">
            {user.email} <strong>({user.rol})</strong>
          </span>
          <button className="btn-logout" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </header>

      <section className="kpi-strip">
        <div className="kpi-card">
          <span className="kpi-label">Total Atletas / Socios</span>
          <span className="kpi-value">{stats.totalSocios}</span>
          <span className="kpi-sub">Base de datos PostgreSQL</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Membresías Activas</span>
          <span className="kpi-value">{stats.sociosActivos}</span>
          <span className="kpi-sub">Habilitados para reserva</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Clases Programadas</span>
          <span className="kpi-value">{stats.totalClases}</span>
          <span className="kpi-sub">Entrenamiento funcional y sala</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-label">Reservas Confirmadas</span>
          <span className="kpi-value">{stats.totalReservas}</span>
          <span className="kpi-sub">Control de aforo en vivo</span>
        </div>
      </section>

      {rbacStatus && <div className="rbac-banner">{rbacStatus}</div>}

      <main className="main-content">
        {tab === 'socios' && <SociosModule rol={user.rol} />}
        {tab === 'reservas' && <ClasesReservasModule />}
        {tab === 'pagos' && <PagosModule onPagoExitoso={cargarKpis} />}
      </main>

      <AsistenteWidget />
    </div>
  );
}
