import { useState } from 'react';
import { api } from '../services/api';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('admin@gymsystem.com');
  const [password, setPassword] = useState('Admin123*');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.login(email, password);
      localStorage.setItem('gymsystem_token', data.token);
      localStorage.setItem('gymsystem_rol', data.rol);
      localStorage.setItem('gymsystem_email', email);
      onLoginSuccess({ email, rol: data.rol, token: data.token });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="brand-header">
          <h1>🏋️ GymSystem</h1>
          <p>Gestión Integral de Socios, Clases y Reservas</p>
        </div>

        <div className="role-presets">
          <button
            type="button"
            className="btn-preset"
            onClick={() => {
              setEmail('admin@gymsystem.com');
              setPassword('Admin123*');
            }}
          >
            Rol ADMIN
          </button>
          <button
            type="button"
            className="btn-preset"
            onClick={() => {
              setEmail('recepcion@gymsystem.com');
              setPassword('Recep123*');
            }}
          >
            Rol RECEPCIÓN
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Correo Institucional
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {error && <div className="alert-error">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Autenticando...' : 'Ingresar al Sistema'}
          </button>
        </form>
      </div>
    </div>
  );
}