import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPublicTestimonios } from '../../services/publicService';

export default function PublicTestimoniosPage() {
  const { paisSlug } = useParams();
  const [testimonios, setTestimonios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    async function loadTestimonios() {
      try {
        setLoading(true); setError('');
        const data = await getPublicTestimonios(paisSlug);
        setTestimonios(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Error al cargar testimonios');
      } finally { setLoading(false); }
    }
    if (paisSlug) { localStorage.setItem('publicCountry', paisSlug); loadTestimonios(); }
  }, [paisSlug]);

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();
    return testimonios.filter(t => {
      const matchSearch = !s || t.nombre?.toLowerCase().includes(s) || t.cargo?.toLowerCase().includes(s) || t.contenido?.toLowerCase().includes(s);
      const matchFeatured = !onlyFeatured || t.destacado;
      return matchSearch && matchFeatured;
    });
  }, [testimonios, search, onlyFeatured]);

  const formatName = slug => slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : '';

  if (loading) return (
    <div style={s.page}>
      <div style={s.loadingWrap}>
        <div style={s.spinner}/><p style={{color:'rgba(255,255,255,0.6)', marginTop:'16px'}}>Cargando testimonios...</p>
      </div>
    </div>
  );

  return (
    <div style={s.page}>
      <div style={{...s.orb, width:400, height:400, top:'-100px', left:'-100px', background:'radial-gradient(circle, rgba(147,51,234,0.2), transparent 70%)'}}/>
      <div style={{...s.orb, width:300, height:300, bottom:'-80px', right:'-80px', background:'radial-gradient(circle, rgba(236,72,153,0.2), transparent 70%)'}}/>

      <div style={s.header}>
        <span style={s.badge}>💬 Historias que inspiran</span>
        <h1 style={s.title}>Testimonios de <span style={s.gradient}>{formatName(paisSlug)}</span></h1>
        <p style={s.subtitle}>Conoce experiencias reales de personas, empresas y comunidades que hacen parte de esta red.</p>
      </div>

      <div style={{maxWidth:'1100px', margin:'0 auto', padding:'0 24px 60px', position:'relative', zIndex:1}}>
        <div style={s.filterCard}>
          <input style={s.searchInput} value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Buscar por nombre, cargo o contenido..."
            onFocus={e => e.target.style.borderColor='#a855f7'} onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
          <label style={s.switchLabel}>
            <input type="checkbox" checked={onlyFeatured} onChange={e => setOnlyFeatured(e.target.checked)} style={{marginRight:'8px', accentColor:'#a855f7'}}/>
            <span style={{color:'rgba(255,255,255,0.7)', fontSize:'13px'}}>⭐ Solo destacados</span>
          </label>
          <div style={s.countBadge}>
            <strong style={{color:'white', fontSize:'24px'}}>{filtered.length}</strong>
            <span style={{color:'rgba(255,255,255,0.6)', fontSize:'12px'}}>resultado(s)</span>
          </div>
        </div>

        {error && <div style={s.errorBox}>{error}</div>}

        {filtered.length === 0 ? (
          <div style={s.emptyBox}>💬 No hay testimonios publicados para este país.</div>
        ) : (
          <div style={s.grid}>
            {filtered.map(t => (
              <article key={t.id} style={{
                ...s.card,
                background: t.destacado ? 'rgba(168,85,247,0.1)' : 'rgba(255,255,255,0.05)',
                borderColor: t.destacado ? 'rgba(168,85,247,0.4)' : 'rgba(255,255,255,0.08)',
                transform: hoveredCard===t.id ? 'translateY(-8px) scale(1.02)' : 'translateY(0)',
                boxShadow: hoveredCard===t.id ? '0 25px 60px rgba(168,85,247,0.3)' : '0 4px 20px rgba(0,0,0,0.3)',
              }}
                onMouseEnter={() => setHoveredCard(t.id)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                {t.destacado && <div style={s.featuredBar}/>}
                {t.destacado && <span style={s.featuredBadge}>⭐ Destacado</span>}

                <div style={s.photoWrap}>
                  {t.foto_url ? (
                    <img src={t.foto_url} alt={t.nombre} style={s.photo}/>
                  ) : (
                    <div style={s.photoPlaceholder}>👤</div>
                  )}
                </div>

                <div style={{textAlign:'center', marginBottom:'16px'}}>
                  <div style={{fontSize:'28px', color:'#ec4899', marginBottom:'8px'}}>"</div>
                  <p style={s.content}>{t.contenido}</p>
                </div>

                <div style={{textAlign:'center', marginBottom:'16px'}}>
                  <h3 style={s.name}>{t.nombre}</h3>
                  <span style={s.role}>{t.cargo || 'Participante'}{t.empresa ? ` · ${t.empresa}` : ''}</span>
                </div>

                <div style={s.cardFooter}>
                  <span style={s.paisBadge}>{t.pais?.nombre || formatName(paisSlug)}</span>
                  <div style={{display:'flex', gap:'8px', alignItems:'center'}}>
                    {t.instagram_url && <a href={t.instagram_url} target="_blank" rel="noreferrer" style={s.socialBtn}>📸</a>}
                    {t.facebook_url && <a href={t.facebook_url} target="_blank" rel="noreferrer" style={s.socialBtn}>📘</a>}
                    <Link to={`/paises/${paisSlug}/testimonios/${t.id}`} style={s.readLink}>Ver más →</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <style>{`
        @keyframes orbFloat { 0%,100%{transform:scale(1) translate(0,0)} 50%{transform:scale(1.1) translate(10px,-15px)} }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}

const s = {
  page: { minHeight:'100vh', background:'linear-gradient(160deg, #0d0118 0%, #1a0533 30%, #0f0a2e 60%, #080412 100%)', fontFamily:"'Segoe UI', sans-serif", position:'relative', overflow:'hidden' },
  orb: { position:'absolute', borderRadius:'50%', animation:'orbFloat 10s ease-in-out infinite', pointerEvents:'none' },
  loadingWrap: { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh' },
  spinner: { width:'48px', height:'48px', border:'4px solid rgba(168,85,247,0.2)', borderTop:'4px solid #a855f7', borderRadius:'50%', animation:'spin 1s linear infinite' },
  header: { textAlign:'center', padding:'60px 24px 40px', position:'relative', zIndex:1 },
  badge: { display:'inline-block', background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.3)', color:'#c084fc', padding:'8px 20px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', marginBottom:'20px' },
  title: { color:'white', fontSize:'clamp(28px,5vw,52px)', fontWeight:'900', margin:'0 0 12px', textTransform:'uppercase' },
  gradient: { background:'linear-gradient(135deg,#f472b6,#a855f7,#38bdf8)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' },
  subtitle: { color:'rgba(255,255,255,0.5)', fontSize:'15px', maxWidth:'600px', margin:'0 auto' },
  filterCard: { display:'flex', gap:'16px', alignItems:'center', flexWrap:'wrap', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'16px', padding:'16px 20px', marginBottom:'24px' },
  searchInput: { flex:1, minWidth:'200px', background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'10px', padding:'12px 16px', color:'white', fontSize:'14px', outline:'none', transition:'border-color 0.3s' },
  switchLabel: { display:'flex', alignItems:'center', cursor:'pointer' },
  countBadge: { display:'flex', flexDirection:'column', alignItems:'center', background:'linear-gradient(135deg,#a855f7,#ec4899)', borderRadius:'12px', padding:'10px 20px', minWidth:'80px' },
  errorBox: { background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'12px', padding:'14px', color:'#fca5a5', marginBottom:'20px' },
  emptyBox: { background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.3)', borderRadius:'12px', padding:'20px', color:'#fcd34d', textAlign:'center' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px,1fr))', gap:'24px' },
  card: { border:'1px solid', borderRadius:'20px', padding:'28px', transition:'all 0.3s cubic-bezier(0.34,1.56,0.64,1)', position:'relative', overflow:'hidden' },
  featuredBar: { position:'absolute', top:0, left:0, right:0, height:'4px', background:'linear-gradient(135deg,#a855f7,#ec4899,#f97316)' },
  featuredBadge: { position:'absolute', top:'16px', right:'16px', background:'rgba(168,85,247,0.2)', border:'1px solid rgba(168,85,247,0.4)', color:'#c084fc', padding:'4px 10px', borderRadius:'20px', fontSize:'11px', fontWeight:'700' },
  photoWrap: { display:'flex', justifyContent:'center', marginBottom:'16px' },
  photo: { width:'90px', height:'90px', borderRadius:'50%', objectFit:'cover', border:'4px solid rgba(168,85,247,0.5)', boxShadow:'0 8px 20px rgba(168,85,247,0.3)' },
  photoPlaceholder: { width:'90px', height:'90px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'36px', background:'linear-gradient(135deg,rgba(168,85,247,0.2),rgba(236,72,153,0.1))', border:'4px solid rgba(168,85,247,0.3)' },
  content: { color:'rgba(255,255,255,0.6)', fontSize:'13px', lineHeight:1.7, fontStyle:'italic', textAlign:'center' },
  name: { color:'white', fontSize:'16px', fontWeight:'800', margin:'0 0 4px' },
  role: { color:'rgba(255,255,255,0.4)', fontSize:'12px' },
  cardFooter: { display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:'16px', paddingTop:'16px', borderTop:'1px solid rgba(255,255,255,0.08)' },
  paisBadge: { background:'rgba(56,189,248,0.15)', color:'#38bdf8', padding:'4px 12px', borderRadius:'20px', fontSize:'11px', fontWeight:'700' },
  socialBtn: { textDecoration:'none', fontSize:'18px' },
  readLink: { color:'#a855f7', fontWeight:'700', fontSize:'13px', textDecoration:'none' },
};