import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardData } from '../../services/dashboardService';
import { useAuth } from '../../hooks/useAuth';

const ROCKETS = [
  { emoji:'🚀', size:32, top:'10%', left:'5%', duration:'12s', delay:'0s', angle:-45 },
  { emoji:'✈️', size:28, top:'25%', right:'8%', duration:'15s', delay:'2s', angle:20 },
  { emoji:'🛸', size:36, top:'60%', left:'3%', duration:'10s', delay:'1s', angle:15 },
  { emoji:'🚀', size:24, top:'80%', right:'5%', duration:'14s', delay:'3s', angle:-30 },
  { emoji:'⭐', size:20, top:'40%', left:'15%', duration:'8s', delay:'0.5s', angle:0 },
  { emoji:'🌟', size:22, top:'15%', right:'20%', duration:'9s', delay:'1.5s', angle:0 },
  { emoji:'✈️', size:30, top:'70%', left:'20%', duration:'13s', delay:'4s', angle:10 },
  { emoji:'🚀', size:26, top:'50%', right:'15%', duration:'11s', delay:'2.5s', angle:-20 },
  { emoji:'💫', size:18, top:'90%', left:'40%', duration:'7s', delay:'1s', angle:0 },
  { emoji:'🛸', size:28, top:'5%', left:'50%', duration:'16s', delay:'3.5s', angle:25 },
  { emoji:'⭐', size:16, top:'35%', right:'30%', duration:'6s', delay:'0s', angle:0 },
  { emoji:'🚀', size:22, top:'75%', right:'35%', duration:'12s', delay:'5s', angle:-15 },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState({ noticias:[], testimonios:[], solicitudes:[], usuarios:[], auditoria:[] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        const result = await getDashboardData();
        setData(result);
      } catch { setError('Error al cargar información del dashboard'); }
      finally { setLoading(false); }
    }
    loadDashboard();
  }, []);

  const stats = useMemo(() => ({
    noticiasPublicadas: data.noticias.filter(i => i.estado === 'publicado').length,
    testimoniosDestacados: data.testimonios.filter(i => i.destacado).length,
    solicitudesPendientes: data.solicitudes.filter(i => i.estado === 'pendiente').length,
    solicitudesProceso: data.solicitudes.filter(i => i.estado === 'en_proceso').length,
    solicitudesGestionadas: data.solicitudes.filter(i => i.estado === 'gestionada').length,
    usuariosActivos: data.usuarios.filter(i => i.estado === 'activo').length,
  }), [data]);

  if (loading) return (
    <div style={s.loadingWrap}>
      <div style={s.loadingSpinner} />
      <p style={{color:'rgba(255,255,255,0.6)', marginTop:'16px'}}>Cargando dashboard...</p>
    </div>
  );

  const cards = [
    { key:'noticias', label:'Noticias', value:data.noticias.length, sub:`${stats.noticiasPublicadas} publicadas`, emoji:'📰', gradient:'linear-gradient(135deg, #a855f7, #7c3aed)', glow:'rgba(168,85,247,0.4)' },
    { key:'testimonios', label:'Testimonios', value:data.testimonios.length, sub:`${stats.testimoniosDestacados} destacados`, emoji:'💬', gradient:'linear-gradient(135deg, #3b82f6, #1d4ed8)', glow:'rgba(59,130,246,0.4)' },
    { key:'solicitudes', label:'Solicitudes', value:data.solicitudes.length, sub:`${stats.solicitudesPendientes} pendientes`, emoji:'📩', gradient:'linear-gradient(135deg, #f97316, #ea580c)', glow:'rgba(249,115,22,0.4)' },
    ...(user?.rol === 'superadmin' ? [{ key:'usuarios', label:'Usuarios activos', value:stats.usuariosActivos, sub:`${data.usuarios.length} registrados`, emoji:'👥', gradient:'linear-gradient(135deg, #10b981, #059669)', glow:'rgba(16,185,129,0.4)' }] : []),
  ];

  const quickActions = [
    { to:'/admin/noticias/create', emoji:'✏️', label:'Nueva noticia', color:'#a855f7' },
    { to:'/admin/testimonios/create', emoji:'💬', label:'Nuevo testimonio', color:'#3b82f6' },
    { to:'/admin/solicitudes', emoji:'📩', label:'Ver solicitudes', color:'#f97316' },
    { to:'/admin/profile', emoji:'👤', label:'Mi perfil', color:'#10b981' },
  ];

  return (
    <div style={s.page}>

      {/* ===== ANIMACIÓN DE FONDO ===== */}
      <div style={s.rocketsBg}>
        {ROCKETS.map((r, i) => (
          <div key={i} style={{
            position:'absolute',
            top: r.top,
            left: r.left,
            right: r.right,
            fontSize: `${r.size}px`,
            animation: `rocketFloat ${r.duration} ease-in-out infinite`,
            animationDelay: r.delay,
            transform: `rotate(${r.angle}deg)`,
            opacity: 0.15,
            pointerEvents: 'none',
            filter: 'blur(0.5px)',
          }}>
            {r.emoji}
          </div>
        ))}
      </div>

      {/* ===== HERO ===== */}
      <div style={s.hero}>
        <div style={s.heroOrb1}/><div style={s.heroOrb2}/>
        <div style={s.heroContent}>
          <span style={s.heroLabel}>✦ Panel general</span>
          <h1 style={s.heroTitle}>Bienvenido, <span style={s.heroName}>{user?.nombre}</span> 👋</h1>
          <p style={s.heroSub}>Resumen administrativo del CMS Multipaís: contenidos, solicitudes, usuarios y actividad reciente.</p>
        </div>
        <div style={s.heroIcon}>🚀</div>
      </div>

      {error && <div style={s.errorBox}>{error}</div>}

      {/* ===== STATS CARDS ===== */}
      <div style={s.cardsGrid}>
        {cards.map((card) => (
          <div
            key={card.key}
            style={{
              ...s.card,
              transform: hoveredCard===card.key ? 'translateY(-8px) scale(1.03)' : 'translateY(0) scale(1)',
              boxShadow: hoveredCard===card.key ? `0 25px 60px ${card.glow}` : '0 4px 20px rgba(0,0,0,0.2)',
            }}
            onMouseEnter={() => setHoveredCard(card.key)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            <div style={{...s.cardIconWrap, background:card.gradient, boxShadow:`0 8px 20px ${card.glow}`}}>
              <span style={{fontSize:'28px'}}>{card.emoji}</span>
            </div>
            <div style={s.cardInfo}>
              <small style={s.cardLabel}>{card.label}</small>
              <h2 style={s.cardValue}>{card.value}</h2>
              <span style={s.cardSub}>{card.sub}</span>
            </div>
            <div style={{...s.cardLine, background:card.gradient}}/>
          </div>
        ))}
      </div>

      {/* ===== MEDIO ===== */}
      <div style={s.midGrid}>
        <div style={s.panel}>
          <h5 style={s.panelTitle}>📊 Estado de solicitudes</h5>
          <DashboardBar label="Pendientes" value={stats.solicitudesPendientes} total={data.solicitudes.length} color="#f97316"/>
          <DashboardBar label="En proceso" value={stats.solicitudesProceso} total={data.solicitudes.length} color="#3b82f6"/>
          <DashboardBar label="Gestionadas" value={stats.solicitudesGestionadas} total={data.solicitudes.length} color="#10b981"/>
        </div>

        <div style={s.panel}>
          <h5 style={s.panelTitle}>⚡ Accesos rápidos</h5>
          <div style={s.actionsGrid}>
            {quickActions.map((a) => (
              <Link key={a.to} to={a.to} style={{...s.actionBtn, borderColor:`${a.color}40`}}
                onMouseEnter={e => { e.currentTarget.style.background=`${a.color}20`; e.currentTarget.style.borderColor=a.color; e.currentTarget.style.transform='translateY(-4px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor=`${a.color}40`; e.currentTarget.style.transform='translateY(0)'; }}
              >
                <span style={{fontSize:'28px'}}>{a.emoji}</span>
                <span style={{color:'rgba(255,255,255,0.8)', fontSize:'13px', fontWeight:'600'}}>{a.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ===== LISTAS ===== */}
      <div style={s.listsGrid}>
        <DashboardList title="📬 Últimas solicitudes" empty="No hay solicitudes." items={data.solicitudes.slice(0,5).map(i => ({ id:i.id, title:i.nombre, subtitle:`${i.correo} · ${i.estado}`, to:`/admin/solicitudes/${i.id}/edit` }))}/>
        <DashboardList title="📰 Últimas noticias" empty="No hay noticias." items={data.noticias.slice(0,5).map(i => ({ id:i.id, title:i.titulo, subtitle:`${i.pais?.nombre||'Sin país'} · ${i.estado}`, to:`/admin/noticias/${i.id}/edit` }))}/>
        {user?.rol === 'superadmin' && (
          <DashboardList title="🔍 Actividad reciente" empty="No hay auditoría." items={data.auditoria.slice(0,5).map(i => ({ id:i.id, title:i.accion, subtitle:`${i.modulo} · ${formatDate(i.created_at)}` }))}/>
        )}
      </div>

      <style>{`
        @keyframes rocketFloat {
          0%   { transform: translateY(0px) translateX(0px) rotate(var(--angle, 0deg)); opacity: 0.12; }
          25%  { transform: translateY(-30px) translateX(15px) rotate(var(--angle, 0deg)); opacity: 0.2; }
          50%  { transform: translateY(-15px) translateX(-10px) rotate(var(--angle, 0deg)); opacity: 0.15; }
          75%  { transform: translateY(-40px) translateX(20px) rotate(var(--angle, 0deg)); opacity: 0.18; }
          100% { transform: translateY(0px) translateX(0px) rotate(var(--angle, 0deg)); opacity: 0.12; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}

function DashboardBar({ label, value, total, color }) {
  const percent = total > 0 ? Math.round((value/total)*100) : 0;
  return (
    <div style={{marginBottom:'20px'}}>
      <div style={{display:'flex', justifyContent:'space-between', marginBottom:'8px'}}>
        <span style={{color:'rgba(255,255,255,0.7)', fontSize:'14px'}}>{label}</span>
        <strong style={{color:'white', fontSize:'14px'}}>{value}</strong>
      </div>
      <div style={{background:'rgba(255,255,255,0.08)', borderRadius:'10px', height:'10px', overflow:'hidden'}}>
        <div style={{width:`${percent}%`, height:'100%', background:color, borderRadius:'10px', transition:'width 1s ease', boxShadow:`0 0 10px ${color}`}}/>
      </div>
    </div>
  );
}

function DashboardList({ title, items, empty }) {
  const [hovered, setHovered] = useState(null);
  return (
    <div style={s.listPanel}>
      <h5 style={s.panelTitle}>{title}</h5>
      {items.length === 0 ? (
        <div style={s.emptyBox}>{empty}</div>
      ) : (
        items.map((item) => (
          item.to ? (
            <Link key={item.id} to={item.to} style={{
              ...s.listItem,
              background: hovered===item.id ? 'rgba(168,85,247,0.1)' : 'rgba(255,255,255,0.03)',
              borderColor: hovered===item.id ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.06)',
            }}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <strong style={{color:'white', fontSize:'13px', display:'block'}}>{item.title}</strong>
              <span style={{color:'rgba(255,255,255,0.45)', fontSize:'12px'}}>{item.subtitle}</span>
            </Link>
          ) : (
            <div key={item.id} style={{...s.listItem, background:'rgba(255,255,255,0.03)', borderColor:'rgba(255,255,255,0.06)'}}>
              <strong style={{color:'white', fontSize:'13px', display:'block'}}>{item.title}</strong>
              <span style={{color:'rgba(255,255,255,0.45)', fontSize:'12px'}}>{item.subtitle}</span>
            </div>
          )
        ))
      )}
    </div>
  );
}

function formatDate(value) {
  if (!value) return 'Sin fecha';
  return new Date(value).toLocaleDateString();
}

const s = {
  page: { padding:'0', animation:'fadeUp 0.6s ease', position:'relative' },
  rocketsBg: { position:'fixed', inset:0, pointerEvents:'none', zIndex:0, overflow:'hidden' },
  loadingWrap: { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'300px' },
  loadingSpinner: { width:'48px', height:'48px', border:'4px solid rgba(168,85,247,0.2)', borderTop:'4px solid #a855f7', borderRadius:'50%', animation:'spin 1s linear infinite' },
  hero: { background:'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #f97316 100%)', borderRadius:'20px', padding:'36px 40px', marginBottom:'28px', display:'flex', alignItems:'center', justifyContent:'space-between', position:'relative', overflow:'hidden', zIndex:1 },
  heroOrb1: { position:'absolute', width:'200px', height:'200px', borderRadius:'50%', background:'rgba(255,255,255,0.1)', top:'-60px', right:'80px', pointerEvents:'none' },
  heroOrb2: { position:'absolute', width:'120px', height:'120px', borderRadius:'50%', background:'rgba(255,255,255,0.08)', bottom:'-30px', right:'20px', pointerEvents:'none' },
  heroContent: { position:'relative', zIndex:1 },
  heroLabel: { color:'rgba(255,255,255,0.8)', fontSize:'12px', fontWeight:'700', letterSpacing:'2px', textTransform:'uppercase' },
  heroTitle: { color:'white', fontSize:'clamp(22px,3vw,32px)', fontWeight:'800', margin:'8px 0 10px', lineHeight:1.2 },
  heroName: { color:'rgba(255,255,255,0.9)' },
  heroSub: { color:'rgba(255,255,255,0.75)', fontSize:'14px', maxWidth:'500px', lineHeight:1.6, margin:0 },
  heroIcon: { fontSize:'64px', position:'relative', zIndex:1 },
  errorBox: { background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'12px', padding:'14px 18px', color:'#fca5a5', marginBottom:'20px', position:'relative', zIndex:1 },
  cardsGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'16px', marginBottom:'24px', position:'relative', zIndex:1 },
  card: { background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px', padding:'24px', display:'flex', flexDirection:'column', gap:'12px', transition:'all 0.3s cubic-bezier(0.34,1.56,0.64,1)', position:'relative', overflow:'hidden', cursor:'default' },
  cardIconWrap: { width:'60px', height:'60px', borderRadius:'16px', display:'flex', alignItems:'center', justifyContent:'center' },
  cardInfo: { display:'flex', flexDirection:'column', gap:'4px' },
  cardLabel: { color:'rgba(255,255,255,0.5)', fontSize:'12px', fontWeight:'600', textTransform:'uppercase', letterSpacing:'1px' },
  cardValue: { color:'white', fontSize:'36px', fontWeight:'800', margin:0, lineHeight:1 },
  cardSub: { color:'rgba(255,255,255,0.4)', fontSize:'12px' },
  cardLine: { position:'absolute', bottom:0, left:0, right:0, height:'3px' },
  midGrid: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginBottom:'24px', position:'relative', zIndex:1 },
  panel: { background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px', padding:'24px' },
  panelTitle: { color:'white', fontWeight:'700', fontSize:'16px', marginBottom:'20px' },
  actionsGrid: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' },
  actionBtn: { display:'flex', flexDirection:'column', alignItems:'center', gap:'8px', padding:'16px', background:'rgba(255,255,255,0.03)', border:'1px solid', borderRadius:'14px', textDecoration:'none', transition:'all 0.3s', cursor:'pointer' },
  listsGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px,1fr))', gap:'16px', position:'relative', zIndex:1 },
  listPanel: { background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px', padding:'24px' },
  listItem: { display:'block', padding:'12px 14px', borderRadius:'12px', border:'1px solid', marginBottom:'8px', textDecoration:'none', transition:'all 0.2s' },
  emptyBox: { color:'rgba(255,255,255,0.4)', fontSize:'13px', textAlign:'center', padding:'20px' },
};