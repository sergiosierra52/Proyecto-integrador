import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

export default function PublicNoticiaDetailPage() {
  const { paisSlug, noticiaSlug } = useParams();
  const [noticia, setNoticia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scrolled, setScrolled] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadNoticia() {
      try {
        setLoading(true); setError('');
        const response = await axiosClient.get(
          `/public/paises/${paisSlug}/noticias/${noticiaSlug}`
        );
        setNoticia(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'No fue posible cargar la noticia');
      } finally {
        setLoading(false);
      }
    }
    loadNoticia();
  }, [paisSlug, noticiaSlug]);

  useEffect(() => {
    function onScroll() {
      const el = document.documentElement;
      const pct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
      setScrolled(Math.min(pct, 100));
    }
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleCopy() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const paragraphs = noticia?.contenido?.split('\n').filter(p => p.trim()) || [];
  const readingMins = Math.max(1, Math.ceil(paragraphs.join(' ').split(' ').length / 200));

  if (loading) return (
    <main style={s.page}>
      <style>{keyframes}</style>
      <div style={s.loadingWrap}>
        <div style={s.spinner} />
        <p style={{ color:'rgba(255,255,255,0.6)', marginTop:16, fontSize:15 }}>Cargando noticia...</p>
      </div>
    </main>
  );

  if (error || !noticia) return (
    <main style={s.page}>
      <style>{keyframes}</style>
      <div style={{ maxWidth:680, margin:'80px auto', padding:'0 24px', textAlign:'center' }}>
        <div style={{ fontSize:64, marginBottom:20 }}>📭</div>
        <h2 style={{ color:'white', fontWeight:900 }}>Noticia no encontrada</h2>
        <p style={{ color:'rgba(255,255,255,0.55)', marginBottom:28 }}>{error}</p>
        <Link to={`/paises/${paisSlug}/noticias`} style={s.backBtn}>← Volver a noticias</Link>
      </div>
    </main>
  );

  return (
    <main style={s.page}>
      <style>{keyframes}</style>

      {/* ── Barra de progreso de lectura ── */}
      <div style={{ position:'fixed', top:0, left:0, right:0, height:4, zIndex:9999, background:'rgba(255,255,255,0.07)' }}>
        <div style={{ height:'100%', width:`${scrolled}%`, background:'linear-gradient(90deg,#87007f,#c21887,#0d6efd)', transition:'width 0.1s linear', borderRadius:'0 4px 4px 0' }} />
      </div>

      {/* ══════════════════════════════════════════
          HERO — imagen como fondo con overlay
          que mezcla los colores de la marca
      ══════════════════════════════════════════ */}
      <div style={{
        position: 'relative',
        minHeight: '88vh',
        display: 'flex',
        alignItems: 'flex-end',
        overflow: 'hidden',

        /* La imagen original de fondo */
        backgroundImage: noticia.imagen_principal_url
          ? `url(${noticia.imagen_principal_url})`
          : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: '#150830',
      }}>

        {/* Capa 1 — mezcla de colores de marca con MUY BAJA opacidad
            para que la imagen se vea pero con tinte de marca */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(135deg, rgba(135,0,127,0.30) 0%, rgba(13,110,253,0.18) 100%)',
          mixBlendMode: 'multiply',
        }} />

        {/* Capa 2 — gradiente de abajo hacia arriba para legibilidad del texto
            Solo oscurece la parte inferior donde va el texto */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(10,5,30,0.95) 0%, rgba(10,5,30,0.55) 45%, rgba(10,5,30,0.10) 100%)',
        }} />

        {/* Orbes decorativos */}
        <div style={s.orb1} />
        <div style={s.orb2} />

        {/* Botón volver — arriba izquierda */}
        <div style={{ position:'absolute', top:36, left:'50%', transform:'translateX(-50%)', width:'100%', maxWidth:860, padding:'0 24px', zIndex:2 }}>
          <Link to={`/paises/${paisSlug}/noticias`} style={s.backLink}>
            <i className="bi bi-arrow-left-circle-fill" style={{ fontSize:18 }} />
            Volver a noticias
          </Link>
        </div>

        {/* Contenido del hero — va pegado a la parte inferior */}
        <div style={{ position:'relative', zIndex:2, width:'100%', maxWidth:860, margin:'0 auto', padding:'0 24px 52px' }}>

          {/* Badges */}
          <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:22 }}>
            <span style={s.badge}>
              <i className="bi bi-geo-alt-fill" /> {noticia.pais?.nombre || paisSlug}
            </span>
            <span style={{ ...s.badge, background:'rgba(13,110,253,0.28)', borderColor:'rgba(13,110,253,0.5)', color:'#93c5fd' }}>
              <i className="bi bi-newspaper" /> Noticias
            </span>
            <span style={{ ...s.badge, background:'rgba(255,255,255,0.10)', borderColor:'rgba(255,255,255,0.22)', color:'rgba(255,255,255,0.82)' }}>
              <i className="bi bi-clock" /> {readingMins} min de lectura
            </span>
          </div>

          {/* Título principal */}
          <h1 style={s.title}>{noticia.titulo}</h1>

          {/* Resumen */}
          <p style={s.summary}>{noticia.resumen}</p>

          {/* Autor + compartir */}
          <div style={s.metaRow}>
            <div style={{ display:'flex', alignItems:'center', gap:12 }}>
              <div style={s.metaAvatar}>
                {(noticia.autor?.nombre || 'L')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ color:'white', fontWeight:700, fontSize:14 }}>
                  {noticia.autor?.nombre || 'Latinoamérica Comparte'}
                </div>
                <div style={{ color:'rgba(255,255,255,0.48)', fontSize:12 }}>Autor</div>
              </div>
            </div>
            <button onClick={handleCopy} style={s.shareBtn}>
              <i className={`bi bi-${copied ? 'check2-circle' : 'share-fill'}`} />
              {copied ? '¡Copiado!' : 'Compartir'}
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          CUERPO DEL ARTÍCULO
      ══════════════════════════════════════════ */}
      <div style={s.contentWrap}>
        <div style={s.contentCard}>

          {/* Línea animada de colores */}
          <div style={s.topLine} />

          <div style={s.articleBody}>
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

          {/* Footer del artículo */}
          <div style={s.articleFooter}>
            <div style={{ display:'flex', alignItems:'center', gap:14 }}>
              <div style={s.authorAvatar}>
                {(noticia.autor?.nombre || 'L')[0].toUpperCase()}
              </div>
              <div>
                <div style={{ color:'white', fontWeight:800, fontSize:15 }}>
                  {noticia.autor?.nombre || 'Latinoamérica Comparte'}
                </div>
                <div style={{ color:'rgba(255,255,255,0.45)', fontSize:13 }}>
                  {noticia.pais?.nombre || paisSlug}
                </div>
              </div>
            </div>
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              <button onClick={handleCopy} style={s.footerShareBtn}>
                <i className={`bi bi-${copied ? 'check2' : 'link-45deg'}`} />
                {copied ? 'Copiado' : 'Copiar enlace'}
              </button>
              <Link to={`/paises/${paisSlug}/noticias`} style={s.footerBackBtn}>
                <i className="bi bi-arrow-left" /> Más noticias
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
    minHeight: '100vh',
    background: 'linear-gradient(160deg,#0a051e 0%,#150830 40%,#0a051e 100%)',
    fontFamily: 'system-ui,-apple-system,sans-serif',
  },
  loadingWrap: {
    display:'flex', flexDirection:'column', alignItems:'center',
    justifyContent:'center', minHeight:'60vh',
  },
  spinner: {
    width:48, height:48,
    border:'4px solid rgba(194,24,135,0.2)',
    borderTop:'4px solid #c21887',
    borderRadius:'50%', animation:'spin 1s linear infinite',
  },

  /* Orbes */
  orb1: {
    position:'absolute', width:600, height:600, borderRadius:'50%',
    background:'radial-gradient(circle,rgba(135,0,127,0.22),transparent 70%)',
    top:-200, right:-150, pointerEvents:'none', zIndex:1,
  },
  orb2: {
    position:'absolute', width:400, height:400, borderRadius:'50%',
    background:'radial-gradient(circle,rgba(13,110,253,0.18),transparent 70%)',
    bottom:-100, left:-100, pointerEvents:'none', zIndex:1,
  },

  backLink: {
    display:'inline-flex', alignItems:'center', gap:8,
    color:'rgba(255,255,255,0.82)', textDecoration:'none',
    fontWeight:700, fontSize:14,
    padding:'9px 18px', borderRadius:999,
    background:'rgba(255,255,255,0.10)',
    border:'1px solid rgba(255,255,255,0.18)',
    backdropFilter:'blur(8px)',
  },
  badge: {
    display:'inline-flex', alignItems:'center', gap:6,
    padding:'6px 14px', borderRadius:999, fontSize:12, fontWeight:800,
    background:'rgba(135,0,127,0.32)', border:'1px solid rgba(194,24,135,0.5)',
    color:'#f0a8e0', letterSpacing:'0.04em',
    backdropFilter:'blur(6px)',
  },
  title: {
    color:'#ffffff', fontWeight:1000,
    fontSize:'clamp(2rem,5vw,3.4rem)',
    lineHeight:1.1, margin:'0 0 18px',
    textShadow:'0 2px 24px rgba(0,0,0,0.6)',
  },
  summary: {
    color:'rgba(255,255,255,0.80)',
    fontSize:'clamp(1rem,2vw,1.15rem)',
    lineHeight:1.8, maxWidth:750, margin:'0 0 26px',
    textShadow:'0 1px 8px rgba(0,0,0,0.5)',
  },
  metaRow: {
    display:'flex', alignItems:'center',
    justifyContent:'space-between', flexWrap:'wrap', gap:14,
    paddingTop:18, borderTop:'1px solid rgba(255,255,255,0.14)',
  },
  metaAvatar: {
    width:42, height:42, borderRadius:'50%',
    background:'linear-gradient(135deg,#87007f,#c21887)',
    display:'grid', placeItems:'center',
    color:'white', fontWeight:900, fontSize:16,
    boxShadow:'0 4px 14px rgba(194,24,135,0.45)',
    border:'2px solid rgba(255,255,255,0.2)',
  },
  shareBtn: {
    display:'inline-flex', alignItems:'center', gap:8,
    padding:'10px 20px', borderRadius:999, cursor:'pointer',
    background:'rgba(255,255,255,0.10)',
    border:'1px solid rgba(255,255,255,0.22)',
    color:'white', fontWeight:700, fontSize:14,
    backdropFilter:'blur(8px)',
  },

  /* Contenido */
  contentWrap: { maxWidth:860, margin:'0 auto 80px', padding:'32px 24px 0' },
  contentCard: {
    borderRadius:28, overflow:'hidden',
    background:'rgba(255,255,255,0.04)',
    border:'1px solid rgba(255,255,255,0.09)',
    backdropFilter:'blur(14px)',
    boxShadow:'0 30px 80px rgba(0,0,0,0.45)',
  },
  topLine: {
    height:4,
    background:'linear-gradient(90deg,#87007f,#c21887,#0d6efd,#87007f)',
    backgroundSize:'200% 100%',
    animation:'shimmer 3s linear infinite',
  },
  articleBody: { padding:'clamp(28px,5vw,52px)' },
  paragraph: {
    color:'rgba(255,255,255,0.85)',
    fontSize:'clamp(1rem,1.8vw,1.08rem)',
    lineHeight:2, marginBottom:'1.8rem',
  },
  dropCap: {
    float:'left', fontSize:'4.5rem', lineHeight:0.75,
    fontWeight:900, marginRight:10, marginTop:8,
    background:'linear-gradient(135deg,#c21887,#0d6efd)',
    WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
  },
  divider: { display:'flex', justifyContent:'center', gap:10, margin:'2.5rem 0' },
  dot: {
    width:8, height:8, borderRadius:'50%',
    background:'linear-gradient(135deg,#87007f,#c21887)',
    display:'inline-block',
  },

  articleFooter: {
    display:'flex', justifyContent:'space-between',
    alignItems:'center', flexWrap:'wrap', gap:16,
    padding:'24px clamp(28px,5vw,52px)',
    borderTop:'1px solid rgba(255,255,255,0.08)',
    background:'rgba(255,255,255,0.03)',
  },
  authorAvatar: {
    width:50, height:50, borderRadius:'50%',
    background:'linear-gradient(135deg,#87007f,#c21887)',
    display:'grid', placeItems:'center',
    color:'white', fontWeight:900, fontSize:18,
    boxShadow:'0 6px 18px rgba(194,24,135,0.35)',
    border:'3px solid rgba(255,255,255,0.12)',
  },
  footerShareBtn: {
    display:'inline-flex', alignItems:'center', gap:7,
    padding:'10px 18px', borderRadius:12, cursor:'pointer',
    background:'rgba(194,24,135,0.15)', border:'1px solid rgba(194,24,135,0.35)',
    color:'#f0a8e0', fontWeight:700, fontSize:13,
  },
  footerBackBtn: {
    display:'inline-flex', alignItems:'center', gap:7,
    padding:'10px 18px', borderRadius:12,
    background:'linear-gradient(135deg,#87007f,#c21887)',
    color:'white', fontWeight:800, fontSize:13, textDecoration:'none',
    boxShadow:'0 8px 20px rgba(194,24,135,0.3)',
  },
  backBtn: {
    display:'inline-flex', alignItems:'center', gap:8,
    padding:'12px 24px', borderRadius:999,
    background:'linear-gradient(135deg,#87007f,#c21887)',
    color:'white', fontWeight:800, textDecoration:'none',
  },
};

const keyframes = `
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes shimmer {
    0%   { background-position: 0% 50%; }
    100% { background-position: 200% 50%; }
  }
`;