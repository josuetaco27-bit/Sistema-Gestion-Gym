import { useState } from 'react';
import LoginPage from './pages/LoginPage';
import SociosModule from './components/SociosModule';
import ClasesReservasModule from './components/ClasesReservasModule';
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
          <h1>🏋️ GymSystem</h1>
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

      {rbacStatus && (
        <div className="rbac-banner">
          {rbacStatus}
        </div>
      )}

      <main className="main-content">
        {tab === 'socios' ? (
          <SociosModule rol={user.rol} />
        ) : (
          <ClasesReservasModule />
        )}
      </main>

      <AsistenteWidget />
    </div>
  );
}
