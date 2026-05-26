import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const ROCKETS = [
  { emoji:'🚀', size:28, top:'5%', left:'8%', duration:'12s', delay:'0s' },
  { emoji:'✈️', size:24, top:'15%', right:'10%', duration:'15s', delay:'2s' },
  { emoji:'🛸', size:32, top:'35%', left:'2%', duration:'10s', delay:'1s' },
  { emoji:'🚀', size:20, top:'55%', right:'6%', duration:'14s', delay:'3s' },
  { emoji:'⭐', size:18, top:'70%', left:'12%', duration:'8s', delay:'0.5s' },
  { emoji:'🌟', size:20, top:'20%', right:'25%', duration:'9s', delay:'1.5s' },
  { emoji:'✈️', size:26, top:'80%', left:'18%', duration:'13s', delay:'4s' },
  { emoji:'🚀', size:22, top:'45%', right:'18%', duration:'11s', delay:'2.5s' },
  { emoji:'💫', size:16, top:'90%', left:'45%', duration:'7s', delay:'1s' },
  { emoji:'🛸', size:24, top:'8%', left:'55%', duration:'16s', delay:'3.5s' },
  { emoji:'⭐', size:14, top:'60%', right:'30%', duration:'6s', delay:'0s' },
  { emoji:'🚀', size:20, top:'75%', right:'40%', duration:'12s', delay:'5s' },
  { emoji:'💫', size:18, top:'30%', left:'35%', duration:'9s', delay:'2s' },
  { emoji:'🌟', size:16, top:'88%', right:'15%', duration:'11s', delay:'1s' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="admin-shell" style={{position:'relative', overflow:'hidden'}}>

      {/* ===== ANIMACIÓN COHETES FONDO ===== */}
      <div style={{position:'fixed', inset:0, pointerEvents:'none', zIndex:0, overflow:'hidden'}}>
        {ROCKETS.map((r, i) => (
          <div key={i} style={{
            position: 'absolute',
            top: r.top,
            left: r.left,
            right: r.right,
            fontSize: `${r.size}px`,
            animation: `rocketFloat ${r.duration} ease-in-out infinite`,
            animationDelay: r.delay,
            opacity: 0.12,
            pointerEvents: 'none',
            filter: 'blur(0.5px)',
            zIndex: 0,
          }}>
            {r.emoji}
          </div>
        ))}
      </div>

      {/* ===== SIDEBAR ===== */}
      <aside className="admin-sidebar" style={{position:'relative', zIndex:2}}>
        <div className="brand-box">
          <div className="brand-icon">LC</div>
          <div>
            <h4>CMS Multipaís</h4>
            <span>Panel administrativo</span>
          </div>
        </div>

        <nav className="admin-menu">
          <NavLink to="/admin/dashboard" className="admin-link">
            <i className="bi bi-grid-1x2-fill" /> Dashboard
          </NavLink>
          <NavLink to="/admin/noticias" className="admin-link">
            <i className="bi bi-newspaper" /> Noticias
          </NavLink>
          <NavLink to="/admin/testimonios" className="admin-link">
            <i className="bi bi-chat-quote-fill" /> Testimonios
          </NavLink>
          {['superadmin', 'admin_pais'].includes(user?.rol) && (
            <NavLink to="/admin/solicitudes" className="admin-link">
              <i className="bi bi-envelope-paper-fill" /> Solicitudes
            </NavLink>
          )}
          <NavLink to="/admin/profile" className="admin-link">
            <i className="bi bi-person-circle" /> Mi perfil
          </NavLink>
          <NavLink to="/admin/change-password" className="admin-link">
            <i className="bi bi-key-fill" /> Cambiar contraseña
          </NavLink>
          <NavLink to="/admin/security-question" className="admin-link">
            <i className="bi bi-shield-lock-fill" /> Pregunta de seguridad
          </NavLink>
          {user?.rol === 'superadmin' && (
            <NavLink to="/admin/users" className="admin-link">
              <i className="bi bi-people-fill" /> Usuarios
            </NavLink>
          )}
          {user?.rol === 'superadmin' && (
            <NavLink to="/admin/auditoria" className="admin-link">
              <i className="bi bi-activity" /> Auditoría
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          <small>Latinoamérica Comparte</small>
        </div>
      </aside>

      {/* ===== MAIN ===== */}
      <main className="admin-main" style={{position:'relative', zIndex:1}}>
        <header className="admin-topbar">
          <div>
            <p className="topbar-label">Bienvenido</p>
            <h5>{user?.nombre} {user?.apellido}</h5>
            <span>{user?.rol}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" /> Cerrar sesión
          </button>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>

      <style>{`
        @keyframes rocketFloat {
          0%   { transform: translateY(0px) translateX(0px); opacity: 0.10; }
          25%  { transform: translateY(-25px) translateX(12px); opacity: 0.18; }
          50%  { transform: translateY(-12px) translateX(-8px); opacity: 0.13; }
          75%  { transform: translateY(-35px) translateX(18px); opacity: 0.16; }
          100% { transform: translateY(0px) translateX(0px); opacity: 0.10; }
        }
      `}</style>
    </div>
  );
}