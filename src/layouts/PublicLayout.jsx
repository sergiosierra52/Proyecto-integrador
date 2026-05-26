import { Link, NavLink, Outlet, useParams, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

const defaultCountry = 'argentina';

export default function PublicLayout() {
  const { paisSlug } = useParams();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const prevPath = useRef(location.pathname);

  const selectedCountry =
    paisSlug || localStorage.getItem('publicCountry') || defaultCountry;

  /* Scroll effect */
  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 20); }
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Cierra menú al cambiar de ruta — sin setState síncrono */
  useEffect(() => {
    if (prevPath.current !== location.pathname) {
      prevPath.current = location.pathname;
      setTimeout(() => setMenuOpen(false), 0);
    }
  }, [location.pathname]);

  return (
    <div className="public-site">
      <style>{`
        @keyframes navSlideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmerNav {
          0%   { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 18px rgba(194,24,135,0.35), inset 0 1px 0 rgba(255,255,255,0.25); }
          50%       { box-shadow: 0 0 32px rgba(194,24,135,0.55), inset 0 1px 0 rgba(255,255,255,0.35); }
        }

        .nav-pill {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 9px 20px;
          border-radius: 999px;
          font-weight: 800;
          font-size: 0.88rem;
          text-decoration: none;
          color: rgba(255,255,255,0.85);
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.14);
          backdrop-filter: blur(12px);
          transition: all 0.25s cubic-bezier(0.34,1.56,0.64,1);
          letter-spacing: 0.02em;
          overflow: hidden;
          cursor: pointer;
        }
        .nav-pill::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 45%;
          background: linear-gradient(to bottom, rgba(255,255,255,0.18), transparent);
          border-radius: 999px 999px 0 0;
          pointer-events: none;
        }
        .nav-pill:hover {
          color: white;
          background: rgba(255,255,255,0.15);
          border-color: rgba(255,255,255,0.28);
          transform: translateY(-3px) scale(1.04);
          box-shadow: 0 8px 24px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.3);
        }
        .nav-pill.active {
          color: white;
          background: linear-gradient(135deg, rgba(135,0,127,0.80), rgba(194,24,135,0.75));
          border-color: rgba(194,24,135,0.6);
          transform: translateY(-2px);
          animation: glowPulse 2.5s ease infinite;
        }
        .nav-pill.active::before {
          background: linear-gradient(to bottom, rgba(255,255,255,0.28), transparent);
        }

        .nav-login-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 9px 22px;
          border-radius: 999px;
          font-weight: 900;
          font-size: 0.88rem;
          text-decoration: none;
          color: white;
          position: relative;
          overflow: hidden;
          transition: all 0.25s cubic-bezier(0.34,1.56,0.64,1);
          background: linear-gradient(135deg, #87007f, #c21887, #0d6efd);
          background-size: 200% 200%;
          animation: shimmerNav 3s linear infinite;
          border: 1px solid rgba(255,255,255,0.22);
          box-shadow: 0 6px 22px rgba(194,24,135,0.38), inset 0 1px 0 rgba(255,255,255,0.28);
        }
        .nav-login-pill::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 45%;
          background: linear-gradient(to bottom, rgba(255,255,255,0.25), transparent);
          border-radius: 999px 999px 0 0;
          pointer-events: none;
        }
        .nav-login-pill:hover {
          transform: translateY(-3px) scale(1.06);
          box-shadow: 0 12px 32px rgba(194,24,135,0.52), inset 0 1px 0 rgba(255,255,255,0.35);
        }

        .nav-logo {
          font-weight: 900;
          font-size: 1.05rem;
          text-decoration: none;
          color: white;
          letter-spacing: 0.01em;
          transition: all 0.2s;
          position: relative;
        }
        .nav-logo::after {
          content: '';
          position: absolute;
          bottom: -3px; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, #c21887, #0d6efd);
          border-radius: 999px;
          transform: scaleX(0);
          transition: transform 0.25s ease;
        }
        .nav-logo:hover::after { transform: scaleX(1); }

        .nav-mobile-menu {
          position: absolute;
          top: calc(100% + 10px);
          left: 16px; right: 16px;
          border-radius: 24px;
          padding: 16px;
          background: rgba(15,5,40,0.95);
          border: 1px solid rgba(255,255,255,0.12);
          backdrop-filter: blur(20px);
          box-shadow: 0 20px 60px rgba(0,0,0,0.5);
          display: flex;
          flex-direction: column;
          gap: 10px;
          animation: navSlideDown 0.22s ease;
          z-index: 999;
        }
        .nav-mobile-menu .nav-pill,
        .nav-mobile-menu .nav-login-pill {
          width: 100%;
          justify-content: center;
          padding: 13px 20px;
          font-size: 1rem;
        }

        @media (max-width: 680px) {
          .nav-desktop-menu { display: none !important; }
          .nav-burger-btn   { display: flex !important; }
        }
        @media (min-width: 681px) {
          .nav-burger-btn { display: none !important; }
        }
      `}</style>

      {/* ── NAVBAR ── */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        padding: '14px 6%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        transition: 'all 0.3s ease',
        background: scrolled
          ? 'rgba(10,5,30,0.90)'
          : 'linear-gradient(135deg,rgba(135,0,127,0.92),rgba(194,24,135,0.88),rgba(13,110,253,0.82))',
        backdropFilter: 'blur(20px)',
        borderBottom: scrolled
          ? '1px solid rgba(255,255,255,0.10)'
          : '1px solid rgba(255,255,255,0.18)',
        boxShadow: scrolled
          ? '0 8px 32px rgba(0,0,0,0.4)'
          : '0 4px 24px rgba(135,0,127,0.3)',
        animation: 'navSlideDown 0.4s ease',
      }}>

        {/* Logo */}
        <Link to="/" className="nav-logo">✦ Latinoamérica Comparte</Link>

        {/* Desktop */}
        <nav className="nav-desktop-menu" style={{ display:'flex', alignItems:'center', gap:10 }}>
          <NavLink to={`/paises/${selectedCountry}/noticias`}
            className={({ isActive }) => `nav-pill${isActive ? ' active' : ''}`}>
            📰 Noticias
          </NavLink>
          <NavLink to={`/paises/${selectedCountry}/testimonios`}
            className={({ isActive }) => `nav-pill${isActive ? ' active' : ''}`}>
            💬 Testimonios
          </NavLink>
          <NavLink to={`/paises/${selectedCountry}/solicitudes`}
            className={({ isActive }) => `nav-pill${isActive ? ' active' : ''}`}>
            📩 Solicitudes
          </NavLink>
          <Link to="/admin/login" className="nav-login-pill">🔐 CMS Login</Link>
        </nav>

        {/* Hamburger */}
        <button
          className="nav-burger-btn"
          onClick={() => setMenuOpen(o => !o)}
          style={{ background:'none', border:'none', padding:8, cursor:'pointer', display:'flex', flexDirection:'column', gap:5 }}
        >
          <span style={{ display:'block', width:22, height:2, background:'white', borderRadius:999, transition:'all 0.25s', transform: menuOpen ? 'rotate(45deg) translate(5px,5px)' : 'none' }} />
          <span style={{ display:'block', width:22, height:2, background:'white', borderRadius:999, transition:'all 0.25s', opacity: menuOpen ? 0 : 1 }} />
          <span style={{ display:'block', width:22, height:2, background:'white', borderRadius:999, transition:'all 0.25s', transform: menuOpen ? 'rotate(-45deg) translate(5px,-5px)' : 'none' }} />
        </button>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div className="nav-mobile-menu">
            <NavLink to={`/paises/${selectedCountry}/noticias`}
              className={({ isActive }) => `nav-pill${isActive ? ' active' : ''}`}>
              📰 Noticias
            </NavLink>
            <NavLink to={`/paises/${selectedCountry}/testimonios`}
              className={({ isActive }) => `nav-pill${isActive ? ' active' : ''}`}>
              💬 Testimonios
            </NavLink>
            <NavLink to={`/paises/${selectedCountry}/solicitudes`}
              className={({ isActive }) => `nav-pill${isActive ? ' active' : ''}`}>
              📩 Solicitudes
            </NavLink>
            <Link to="/admin/login" className="nav-login-pill">🔐 CMS Login</Link>
          </div>
        )}

      </header>

      <Outlet />
    </div>
  );
}