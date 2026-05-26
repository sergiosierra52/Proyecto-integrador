// PropositoPage.jsx - CON FONDO DE MAPAS LUMINOSOS CORREGIDO

import { Link } from 'react-router-dom';
import latinoLogo from '../../assets/LATINOAMERICA-LOGO.JPG';

export default function PropositoPage() {
  return (
    <div style={st.page}>
      
      {/* 1. SECCIÓN DEL FONDO: Siluetas de mapas de países con resplandor */}
      <div style={st.mapBackground}>
        {maps.map((map, index) => (
          <img 
            key={index} 
            src={map.img} 
            alt="Mapa regional"
            style={{
              ...st.floatingMap,
              top: `${map.y}%`,
              left: `${map.x}%`,
              opacity: map.opacity,
              animationDelay: `${map.delay}s`,
              animationDuration: `${map.speed}s`,
              width: `${map.size}px`,
            }} 
          />
        ))}
      </div>

      {/* 2. LUCES DE NEÓN TRASSERAS (Orbes de color para dar atmósfera) */}
      <div style={{...st.orb, width: '600px', height: '600px', top: '-100px', left: '-100px', background: 'radial-gradient(circle, rgba(168,85,247,0.25) 0%, transparent 70%)'}}/>
      <div style={{...st.orb, width: '500px', height: '500px', bottom: '-100px', right: '-50px', background: 'radial-gradient(circle, rgba(56,189,248,0.2) 0%, transparent 70%)'}}/>

      {/* CONTENIDO INTERFAZ GLASSMORPHISM */}
      <div style={st.container}>
        
        {/* Botón Volver */}
        <Link to="/" style={st.btnBack}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.12)';
            e.currentTarget.style.transform = 'translateX(-5px)';
            e.currentTarget.style.borderColor = 'rgba(168,85,247,0.4)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
            e.currentTarget.style.transform = 'translateX(0)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
          }}
        >
          <span style={{ marginRight: '8px', fontSize: '16px' }}>←</span> Volver al inicio
        </Link>

        {/* Encabezado Principal */}
        <div style={st.header}>
          <div style={st.logoOuter}>
            <div style={st.logoContainer}>
              <img src={latinoLogo} alt="Latinoamérica Comparte" style={st.logo} />
            </div>
          </div>
          <span style={st.miniBadge}>NUESTRA ESENCIA</span>
          <h1 style={st.title}>Un Manifiesto de <br/><span style={st.gradient}>Unión Regional</span></h1>
          <div style={st.divider}></div>
        </div>

        {/* Grilla de Tarjetas */}
        <div style={st.grid}>
          
          <div style={st.card}>
            <div style={{...st.cardIcon, color: '#f472b6', background: 'rgba(244,114,182,0.1)'}}>🌎</div>
            <h2 style={st.cardTitle}>¿Qué es Latinoamérica Comparte?</h2>
            <p style={st.cardText}>
              Es un <strong>ecosistema digital multipaís</strong> diseñado estratégicamente para romper barreras geográficas y sintonizar las realidades del continente. Nacida con un profundo propósito en Colombia, esta iniciativa hoy expande su fuego e inspiración hacia Ecuador, Argentina y Chile.
            </p>
          </div>

          <div style={st.card}>
            <div style={{...st.cardIcon, color: '#38bdf8', background: 'rgba(56,189,248,0.1)'}}>🚀</div>
            <h2 style={{...st.cardTitle, color: '#38bdf8'}}>Nuestra Misión</h2>
            <p style={st.cardText}>
              Nuestra meta es <strong>visibilizar historias, proyectos y verdades locales</strong> a través de ventanas de comunicación abiertas y transparentes. Unimos personas con visión, empresas conscientes y comunidades resilientes.
            </p>
          </div>

          <div style={st.cardFull}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center'}}>
              <div style={{...st.cardIcon, color: '#a855f7', background: 'rgba(168,85,247,0.15)', marginBottom: '20px', fontSize: '24px'}}>✨</div>
              <h2 style={{...st.cardTitle, color: 'white', fontSize: '24px', textTransform: 'uppercase'}}>¿Cómo lo hacemos latir?</h2>
              <p style={{...st.cardText, fontSize: '16px', maxWidth: '700px', margin: '0 auto', color: 'rgba(255,255,255,0.85)'}}>
                A través de esta plataforma CMS avanzada, administradores y editores de distintos rincones de Latinoamérica colaboran en tiempo real. Juntos curan noticias de alto valor estructural, gestionan solicitudes de apoyo comunitario directo y documentan testimonios con nombres y apellidos.
              </p>
            </div>
          </div>

        </div>

        <p style={st.footerText}>Creado con consciencia social e integración tecnológica regional.</p>
      </div>

      {/* CSS Animaciones nativas de oscilación */}
      <style>{`
        @keyframes floatAndDrift {
          0% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-35px) rotate(3deg); }
          100% { transform: translateY(0) rotate(0deg); }
        }
        @keyframes smoothFadeUp {
          from { opacity: 0; transform: translateY(30px); filter: blur(4px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
      `}</style>
    </div>
  );
}

// Servidor CDN estable con siluetas transparentes de mapas para desarrollo
const maps = [
  
];

const st = {
  page: {
    minHeight: '100vh',
    background: 'radial-gradient(circle at top, #19082d 0%, #0a0210 60%, #030006 100%)',
    fontFamily: "'Segoe UI', Roboto, sans-serif",
    position: 'relative',
    overflow: 'hidden',
    color: 'white',
    padding: '80px 24px'
  },
  mapBackground: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    pointerEvents: 'none',
    zIndex: 0
  },
  floatingMap: {
    position: 'absolute',
    height: 'auto',
    animation: 'floatAndDrift ease-in-out infinite',
    // Filtro especial para transformar siluetas oscuras en luz de neón cian brillante
    filter: 'invert(75%) sepia(80%) saturate(1200%) hue-rotate(140deg) brightness(1.2) drop-shadow(0 0 15px rgba(56,189,248,0.6))'
  },
  orb: { position: 'absolute', borderRadius: '50%', pointerEvents: 'none', zIndex: 1 },
  container: { maxWidth: '900px', margin: '0 auto', position: 'relative', zIndex: 10, animation: 'smoothFadeUp 0.8s ease-out forwards' },
  btnBack: {
    display: 'inline-flex', alignItems: 'center', color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
    fontSize: '14px', fontWeight: '600', marginBottom: '50px', background: 'rgba(255,255,255,0.05)',
    padding: '10px 20px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)',
    backdropFilter: 'blur(10px)', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', transition: 'all 0.3s'
  },
  header: { textAlign: 'center', marginBottom: '60px' },
  logoOuter: { display: 'inline-block', padding: '6px', borderRadius: '50%', background: 'linear-gradient(135deg, #f472b6, #a855f7, #38bdf8)', marginBottom: '20px', boxShadow: '0 15px 35px rgba(168,85,247,0.4)' },
  logoContainer: { width: '90px', height: '90px', borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { width: '85%', height: '85%', objectFit: 'contain' },
  miniBadge: { display: 'block', fontSize: '11px', fontWeight: '800', letterSpacing: '4px', color: '#f472b6', marginBottom: '10px', textTransform: 'uppercase' },
  title: { fontSize: 'clamp(34px, 5vw, 56px)', fontWeight: '900', textTransform: 'uppercase', marginBottom: '16px', lineHeight: '1.1', letterSpacing: '-1px' },
  gradient: { background: 'linear-gradient(135deg, #f472b6 10%, #a855f7 50%, #38bdf8 90%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' },
  divider: { width: '60px', height: '4px', background: 'linear-gradient(90deg, #f472b6, #38bdf8)', margin: '24px auto 0', borderRadius: '2px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '28px', marginBottom: '50px' },
  card: { background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: '28px', padding: '40px 32px', backdropFilter: 'blur(20px)', boxShadow: '0 4px 30px rgba(0,0,0,0.2)', transition: 'all 0.3s' },
  cardIcon: { width: '54px', height: '54px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', marginBottom: '24px' },
  cardTitle: { fontSize: '21px', fontWeight: '800', marginBottom: '16px', color: '#f472b6', letterSpacing: '-0.3px' },
  cardText: { color: 'rgba(255, 255, 255, 0.68)', fontSize: '15px', lineHeight: '1.8', fontWeight: '400' },
  cardFull: { background: 'linear-gradient(135deg, rgba(168,85,247,0.12) 0%, rgba(236,72,153,0.03) 100%)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '32px', padding: '48px 40px', backdropFilter: 'blur(25px)', gridColumn: '1 / -1', boxShadow: '0 10px 40px rgba(0,0,0,0.3)', transition: 'all 0.3s' },
  footerText: { textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginTop: '60px', letterSpacing: '0.5px' }
};