'use client';
import { FormEvent, useEffect, useState } from 'react';
type Session = { role: 'SUPER_ADMIN' | 'AGENCY_ADMIN' | 'AGENT'; organizationId: string | null };
const labels = { SUPER_ADMIN: 'Barmentech Super Admin', AGENCY_ADMIN: 'Agency Admin', AGENT: 'Agente' };
export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [organization, setOrganization] = useState('');
  const [result, setResult] = useState('');
  async function refresh() {
    try { const response = await fetch('/api/access/session', { cache: 'no-store' }); setSession(response.ok ? await response.json() : null); }
    catch { setError('No se pudo conectar con la API.'); } finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/access/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: data.get('email'), password: data.get('password') }) });
      if (!response.ok) throw new Error();
      const value = await response.json(); sessionStorage.setItem('eco_csrf', value.csrf); await refresh();
    } catch { setError('No se pudo iniciar sesión. Revisa tus datos e intenta de nuevo.'); }
  }
  async function post(path: string, body: object = {}) {
    return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-csrf-token': sessionStorage.getItem('eco_csrf') ?? '' }, body: JSON.stringify(body) });
  }
  async function logout() {
    try { const response = await post('/api/access/logout'); if (!response.ok) throw new Error(); sessionStorage.removeItem('eco_csrf'); setSession(null); }
    catch { setError('No se pudo cerrar la sesión.'); }
  }
  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setResult('');
    try { const response = await post('/api/access/organizations/check', { organizationId: session?.role === 'SUPER_ADMIN' ? organization : session?.organizationId }); if (!response.ok) throw new Error(); const data = await response.json(); setResult(`Acceso autorizado: ${data.name}`); }
    catch { setResult('Acceso no autorizado o no disponible.'); }
  }
  if (loading) return <main className="login"><p>Cargando…</p></main>;
  if (!session) return <main className="login"><section className="card"><span className="tag">ECO TRAVEL</span><h1>Portal interno</h1><p>Ingresa para acceder a tu espacio de trabajo.</p><form onSubmit={login}><label>Correo<input name="email" type="email" required autoComplete="username" /></label><label>Contraseña<input name="password" type="password" required autoComplete="current-password" /></label><button>Ingresar</button></form>{error && <p role="alert">{error}</p>}</section></main>;
  return <div className="shell"><aside><strong>Eco Travel</strong><p>Portal interno</p><nav aria-label="Navegación"><span>Inicio</span></nav></aside><div className="content"><header><span>{labels[session.role]}</span><button onClick={logout}>Cerrar sesión</button></header><main><span className="tag">ESPACIO DE TRABAJO</span><h1>Bienvenido</h1><p>Tu acceso: {labels[session.role]}</p><section className="card"><h2>{session.role === 'SUPER_ADMIN' ? 'Soporte de organización' : session.role === 'AGENCY_ADMIN' ? 'Administración de agencia' : 'Panel de agente'}</h2>{session.role === 'AGENT' ? <p>Tu portal está listo para las próximas funciones.</p> : <form onSubmit={check}>{session.role === 'SUPER_ADMIN' && <label>ID de organización<input value={organization} onChange={e => setOrganization(e.target.value)} required /></label>}<button>Comprobar acceso</button></form>}{result && <p role="status">{result}</p>}</section>{error && <p role="alert">{error}</p>}</main></div></div>;
}
