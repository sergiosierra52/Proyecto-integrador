import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPublicTestimonios } from '../../services/publicService';

export default function PublicTestimonioDetailPage() {
  const { paisSlug, id } = useParams();
  const [testimonio, setTestimonio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scrolled, setScrolled] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadTestimonio() {
      try {
        setLoading(true); setError('');
        const data = await getPublicTestimonios(paisSlug);
        const found = data.find(item => Number(item.id) === Number(id));
        if (!found) { setError('Testimonio no encontrado'); return; }
        setTestimonio(found);
      } catch (err) {
        setError(err.response?.data?.error || 'No fue posible cargar el testimonio');
      } finally {
        setLoading(false);
      }
    }
    loadTestimonio();
  }, [paisSlug, id]);

  useEffect(() => {
    function onScroll() {
      const el = document.documentElement;
      setScrolled(Math.min((el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100, 100));
    }
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleCopy() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const paragraphs = testimonio?.contenido?.split('\n').filter(p => p.trim()) || [];

  /* ── Loading ── */
  if (loading) return (
    <main style={s.page}>
      <style>{keyframes}</style>
      <div style={s.loadingWrap}>
        <div style={s.spinner} />
        <p style={{ color:'rgba(255,255,255,0.6)', marginTop:16 }}>Cargando testimonio...</p>
      </div>
    </main>
  );

  /* ── Error ── */
  if (error || !testimonio) return (
    <main style={s.page}>
      <style>{keyframes}</style>
      <div style={{ maxWidth:680, margin:'80px auto', padding:'0 24px', textAlign:'center' }}>
        <div style={{ fontSize:64, marginBottom:20 }}>😶</div>
        <h2 style={{ color:'white', fontWeight:900 }}>Testimonio no encontrado</h2>
        <p style={{ color:'rgba(255,255,255,0.55)', marginBottom:28 }}>{error}</p>
        <Link to={`/paises/${paisSlug}/testimonios`} style={s.backBtn}>← Volver a testimonios</Link>
      </div>
    </main>
  );

  return (
    <main style={s.page}>
      <style>{keyframes}</style>

      {/* ── Barra de progreso ── */}
      <div style={{ position:'fixed', top:0, left:0, right:0, height:4, zIndex:9999, background:'rgba(255,255,255,0.07)' }}>
        <div style={{ height:'100%', width:`${scrolled}%`, background:'linear-gradient(90deg,#87007f,#c21887,#0d6efd)', transition:'width 0.1s linear', borderRadius:'0 4px 4px 0' }} />
      </div>

      {/* ══════════════════════════════
          HERO — foto como fondo
      ══════════════════════════════ */}
      <div style={{
        position:'relative',
        minHeight:'72vh',
        display:'flex',
        alignItems:'flex-end',
        overflow:'hidden',
        backgroundImage: testimonio.foto_url ? `url(${testimonio.foto_url})` : 'none',
        backgroundSize:'cover',
        backgroundPosition:'center top',
        backgroundColor:'#150830',
      }}>
        {/* Tinte marca */}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg,rgba(135,0,127,0.45) 0%,rgba(13,110,253,0.25) 100%)', mixBlendMode:'multiply' }} />
        {/* Gradiente legibilidad */}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top,rgba(10,5,30,0.97) 0%,rgba(10,5,30,0.55) 45%,rgba(10,5,30,0.12) 100%)' }} />

        {/* Orbes */}
        <div style={s.orb1} />
        <div style={s.orb2} />

        {/* Botón volver */}
        <div style={{ position:'absolute', top:36, left:'50%', transform:'translateX(-50%)', width:'100%', maxWidth:1000, padding:'0 24px', zIndex:2 }}>
          <Link to={`/paises/${paisSlug}/testimonios`} style={s.backLink}>
            <i className="bi bi-arrow-left-circle-fill" style={{ fontSize:18 }} />
            Volver a testimonios
          </Link>
        </div>

        {/* Contenido hero */}
        <div style={{ position:'relative', zIndex:2, width:'100%', maxWidth:1000, margin:'0 auto', padding:'0 24px 52px', display:'flex', alignItems:'flex-end', gap:40, flexWrap:'wrap' }}>

          {/* Foto circular grande */}
          <div style={s.photoWrap}>
            {testimonio.foto_url ? (
              <img src={testimonio.foto_url} alt={testimonio.nombre} style={s.photo} />
            ) : (
              <div style={s.photoPlaceholder}>
                <i className="bi bi-person" style={{ fontSize:52, color:'rgba(255,255,255,0.6)' }} />
              </div>
            )}
            {testimonio.destacado && (
              <div style={s.starBadge}>⭐</div>
            )}
          </div>

          {/* Info */}
          <div style={{ flex:1, minWidth:260 }}>
            {/* Badges */}
            <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:18 }}>
              {testimonio.destacado && (
                <span style={s.featuredBadge}>⭐ Testimonio destacado</span>
              )}
              <span style={s.badge}>
                <i className="bi bi-geo-alt-fill" /> {testimonio.pais?.nombre || paisSlug}
              </span>
            </div>

            <h1 style={s.heroName}>{testimonio.nombre}</h1>
            <p style={s.heroRole}>
              {testimonio.cargo || 'Participante'}
              {testimonio.empresa ? ` · ${testimonio.empresa}` : ''}
            </p>

            {/* Redes + compartir */}
            <div style={{ display:'flex', alignItems:'center', gap:12, marginTop:20, flexWrap:'wrap' }}>
              {testimonio.instagram_url && (
                <a href={testimonio.instagram_url} target="_blank" rel="noreferrer" style={s.socialBtn}>
                  <i className="bi bi-instagram" />
                </a>
              )}
              {testimonio.facebook_url && (
                <a href={testimonio.facebook_url} target="_blank" rel="noreferrer" style={s.socialBtn}>
                  <i className="bi bi-facebook" />
                </a>
              )}
              <button onClick={handleCopy} style={s.shareBtn}>
                <i className={`bi bi-${copied ? 'check2-circle' : 'share-fill'}`} />
                {copied ? '¡Copiado!' : 'Compartir'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════
          CONTENIDO DEL TESTIMONIO
      ══════════════════════════════ */}
      <div style={s.contentWrap}>

        {/* Tarjeta principal con cita */}
        <div style={s.contentCard}>
          <div style={s.topLine} />

          <div style={s.cardBody}>
            {/* Ícono de cita gigante */}
            <div style={s.quoteIcon}>❝</div>

            <h2 style={s.quoteTitle}>Historia de impacto</h2>

            <div style={s.quoteBody}>
              {paragraphs.map((p, i) => (
                <div key={i}>
                  {i === 0 ? (
                    <p style={s.paragraph}>
                      <span style={s.dropCap}>{p[0]}</span>
                      {p.slice(1)}
                    </p>
                  ) : (
                    <p style={s.paragraph}>{p}</p>
                  )}
                  {(i + 1) % 3 === 0 && i !== paragraphs.length - 1 && (
                    <div style={s.divider}>
                      <span style={s.dot} /><span style={s.dot} /><span style={s.dot} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div style={s.cardFooter}>
            <div style={{ display:'flex', alignItems:'center', gap:14 }}>
              <div style={s.footerAvatar}>
                {(testimonio.nombre || 'T')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ color:'white', fontWeight:800, fontSize:15 }}>{testimonio.nombre}</div>
                <div style={{ color:'rgba(255,255,255,0.45)', fontSize:13 }}>
                  {testimonio.cargo || 'Participante'}{testimonio.empresa ? ` · ${testimonio.empresa}` : ''}
                </div>
              </div>
            </div>
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              <button onClick={handleCopy} style={s.footerShareBtn}>
                <i className={`bi bi-${copied ? 'check2' : 'link-45deg'}`} />
                {copied ? 'Copiado' : 'Copiar enlace'}
              </button>
              <Link to={`/paises/${paisSlug}/testimonios`} style={s.footerBackBtn}>
                <i className="bi bi-arrow-left" /> Más testimonios
              </Link>
            </div>
          </div>
        </div>

      </div>
    </main>
  );
}

/* ── Estilos ── */
const s = {
  page: {
    minHeight:'100vh',
    background:'linear-gradient(160deg,#0a051e 0%,#150830 40%,#0a051e 100%)',
    fontFamily:'system-ui,-apple-system,sans-serif',
  },
  loadingWrap: { display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'60vh' },
  spinner: { width:48, height:48, border:'4px solid rgba(194,24,135,0.2)', borderTop:'4px solid #c21887', borderRadius:'50%', animation:'spin 1s linear infinite' },

  orb1: { position:'absolute', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(135,0,127,0.22),transparent 70%)', top:-200, right:-150, pointerEvents:'none', zIndex:1 },
  orb2: { position:'absolute', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(13,110,253,0.18),transparent 70%)', bottom:-100, left:-100, pointerEvents:'none', zIndex:1 },

  backLink: { display:'inline-flex', alignItems:'center', gap:8, color:'rgba(255,255,255,0.85)', textDecoration:'none', fontWeight:700, fontSize:14, padding:'9px 18px', borderRadius:999, background:'rgba(255,255,255,0.10)', border:'1px solid rgba(255,255,255,0.18)', backdropFilter:'blur(8px)' },

  photoWrap: { position:'relative', flexShrink:0 },
  photo: { width:160, height:160, borderRadius:'50%', objectFit:'cover', objectPosition:'center', display:'block', border:'5px solid rgba(255,255,255,0.22)', boxShadow:'0 20px 50px rgba(0,0,0,0.5), 0 0 0 3px rgba(194,24,135,0.5)' },
  photoPlaceholder: { width:160, height:160, borderRadius:'50%', background:'rgba(135,0,127,0.3)', display:'grid', placeItems:'center', border:'5px solid rgba(255,255,255,0.15)' },
  starBadge: { position:'absolute', bottom:4, right:4, fontSize:24, filter:'drop-shadow(0 2px 6px rgba(0,0,0,0.5))' },

  featuredBadge: { display:'inline-flex', alignItems:'center', gap:6, padding:'6px 14px', borderRadius:999, fontSize:12, fontWeight:800, background:'rgba(251,191,36,0.22)', border:'1px solid rgba(251,191,36,0.45)', color:'#fcd34d', letterSpacing:'0.04em' },
  badge: { display:'inline-flex', alignItems:'center', gap:6, padding:'6px 14px', borderRadius:999, fontSize:12, fontWeight:800, background:'rgba(135,0,127,0.32)', border:'1px solid rgba(194,24,135,0.5)', color:'#f0a8e0', letterSpacing:'0.04em', backdropFilter:'blur(6px)' },

  heroName: { color:'#ffffff', fontWeight:1000, fontSize:'clamp(2rem,5vw,3.2rem)', lineHeight:1.1, margin:'0 0 10px', textShadow:'0 2px 24px rgba(0,0,0,0.6)' },
  heroRole: { color:'rgba(255,255,255,0.70)', fontSize:'clamp(1rem,2vw,1.15rem)', margin:0, fontWeight:500 },

  socialBtn: { width:42, height:42, borderRadius:'50%', display:'grid', placeItems:'center', background:'rgba(255,255,255,0.12)', border:'1px solid rgba(255,255,255,0.22)', color:'white', textDecoration:'none', fontSize:18, backdropFilter:'blur(6px)' },
  shareBtn: { display:'inline-flex', alignItems:'center', gap:8, padding:'10px 20px', borderRadius:999, cursor:'pointer', background:'rgba(255,255,255,0.10)', border:'1px solid rgba(255,255,255,0.22)', color:'white', fontWeight:700, fontSize:14, backdropFilter:'blur(8px)' },

  contentWrap: { maxWidth:900, margin:'0 auto 80px', padding:'36px 24px 0' },
  contentCard: { borderRadius:28, overflow:'hidden', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.09)', backdropFilter:'blur(14px)', boxShadow:'0 30px 80px rgba(0,0,0,0.45)' },
  topLine: { height:4, background:'linear-gradient(90deg,#87007f,#c21887,#0d6efd,#87007f)', backgroundSize:'200% 100%', animation:'shimmer 3s linear infinite' },
  cardBody: { padding:'clamp(28px,5vw,52px)' },

  quoteIcon: { fontSize:80, lineHeight:1, color:'#c21887', opacity:0.7, marginBottom:8, fontFamily:'Georgia,serif' },
  quoteTitle: { color:'white', fontWeight:1000, fontSize:'clamp(1.6rem,4vw,2.6rem)', margin:'0 0 28px' },
  quoteBody: {},

  paragraph: { color:'rgba(255,255,255,0.85)', fontSize:'clamp(1rem,1.8vw,1.08rem)', lineHeight:2, marginBottom:'1.8rem' },
  dropCap: { float:'left', fontSize:'4.5rem', lineHeight:0.75, fontWeight:900, marginRight:10, marginTop:8, background:'linear-gradient(135deg,#c21887,#0d6efd)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' },
  divider: { display:'flex', justifyContent:'center', gap:10, margin:'2.5rem 0' },
  dot: { width:8, height:8, borderRadius:'50%', background:'linear-gradient(135deg,#87007f,#c21887)', display:'inline-block' },

  cardFooter: { display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:16, padding:'24px clamp(28px,5vw,52px)', borderTop:'1px solid rgba(255,255,255,0.08)', background:'rgba(255,255,255,0.03)' },
  footerAvatar: { width:50, height:50, borderRadius:'50%', background:'linear-gradient(135deg,#87007f,#c21887)', display:'grid', placeItems:'center', color:'white', fontWeight:900, fontSize:18, boxShadow:'0 6px 18px rgba(194,24,135,0.35)', border:'3px solid rgba(255,255,255,0.12)' },
  footerShareBtn: { display:'inline-flex', alignItems:'center', gap:7, padding:'10px 18px', borderRadius:12, cursor:'pointer', background:'rgba(194,24,135,0.15)', border:'1px solid rgba(194,24,135,0.35)', color:'#f0a8e0', fontWeight:700, fontSize:13 },
  footerBackBtn: { display:'inline-flex', alignItems:'center', gap:7, padding:'10px 18px', borderRadius:12, background:'linear-gradient(135deg,#87007f,#c21887)', color:'white', fontWeight:800, fontSize:13, textDecoration:'none', boxShadow:'0 8px 20px rgba(194,24,135,0.3)' },
  backBtn: { display:'inline-flex', alignItems:'center', gap:8, padding:'12px 24px', borderRadius:999, background:'linear-gradient(135deg,#87007f,#c21887)', color:'white', fontWeight:800, textDecoration:'none' },
};

const keyframes = `
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes shimmer {
    0%   { background-position: 0% 50%; }
    100% { background-position: 200% 50%; }
  }
`;