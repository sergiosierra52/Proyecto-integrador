import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPublicNoticias } from '../../services/publicService';

const ITEMS_PER_PAGE = 6;

export default function PublicNoticiasPage() {
  const { paisSlug } = useParams();
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    async function loadNoticias() {
      try {
        setLoading(true); setError('');
        const data = await getPublicNoticias(paisSlug);
        setNoticias(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Error al cargar noticias');
      } finally { setLoading(false); }
    }
    if (paisSlug) { localStorage.setItem('publicCountry', paisSlug); loadNoticias(); }
  }, [paisSlug]);

  const filteredNoticias = useMemo(() => {
    const s = search.toLowerCase().trim();
    return noticias.filter(n => !s || n.titulo?.toLowerCase().includes(s) || n.resumen?.toLowerCase().includes(s));
  }, [noticias, search]);

  const totalPages = Math.ceil(filteredNoticias.length / ITEMS_PER_PAGE) || 1;
  const paginatedNoticias = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredNoticias.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredNoticias, currentPage]);

  const formatName = (slug) => slug ? slug.charAt(0).toUpperCase() + slug.slice(1) : '';

  if (loading) return (
    <div style={s.page}>
      <div style={s.loadingWrap}>
        <div style={s.spinner}/><p style={{color:'rgba(255,255,255,0.6)', marginTop:'16px'}}>Cargando noticias...</p>
      </div>
    </div>
  );

  return (
    <div style={s.page}>
      {/* Orbes fondo */}
      <div style={{...s.orb, width:400, height:400, top:'-100px', left:'-100px', background:'radial-gradient(circle, rgba(147,51,234,0.2), transparent 70%)'}}/>
      <div style={{...s.orb, width:300, height:300, bottom:'-80px', right:'-80px', background:'radial-gradient(circle, rgba(236,72,153,0.2), transparent 70%)'}}/>

      {/* Header */}
      <div style={s.header}>
        <span style={s.badge}>📰 Noticias públicas</span>
        <h1 style={s.title}>Noticias de <span style={s.gradient}>{formatName(paisSlug)}</span></h1>
        <p style={s.subtitle}>Consulta novedades, historias y actualizaciones publicadas para este país.</p>
      </div>

      {/* Filtro */}
      <div style={{maxWidth:'1100px', margin:'0 auto', padding:'0 24px 24px'}}>
        <div style={s.filterCard}>
          <input
            style={s.searchInput}
            value={search}
            onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="🔍 Buscar por título o resumen..."
            onFocus={e => e.target.style.borderColor='#a855f7'}
            onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.1)'}
          />
          <div style={s.countBadge}>
            <strong style={{color:'white', fontSize:'24px'}}>{filteredNoticias.length}</strong>
            <span style={{color:'rgba(255,255,255,0.6)', fontSize:'12px'}}>resultado(s)</span>
          </div>
        </div>

        {error && <div style={s.errorBox}>{error}</div>}

        {filteredNoticias.length === 0 ? (
          <div style={s.emptyBox}>📭 No hay noticias publicadas para este país.</div>
        ) : (
          <>
            <div style={s.grid}>
              {paginatedNoticias.map((noticia) => (
                <article key={noticia.id}
                  style={{
                    ...s.card,
                    transform: hoveredCard===noticia.id ? 'translateY(-8px) scale(1.02)' : 'translateY(0)',
                    boxShadow: hoveredCard===noticia.id ? '0 25px 60px rgba(168,85,247,0.3)' : '0 4px 20px rgba(0,0,0,0.3)',
                  }}
                  onMouseEnter={() => setHoveredCard(noticia.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div style={s.cardImage}>
                    {noticia.imagen_principal_url ? (
                      <img src={noticia.imagen_principal_url} alt={noticia.titulo} style={{width:'100%', height:'100%', objectFit:'cover'}}/>
                    ) : (
                      <div style={s.imagePlaceholder}>📰</div>
                    )}
                    <div style={s.cardImageOverlay}/>
                    <span style={s.cardBadge}>{noticia.pais?.nombre || formatName(paisSlug)}</span>
                  </div>
                  <div style={s.cardBody}>
                    <h3 style={s.cardTitle}>{noticia.titulo}</h3>
                    <p style={s.cardText}>{noticia.resumen}</p>
                    <div style={s.cardFooter}>
                      <small style={{color:'rgba(255,255,255,0.4)', fontSize:'12px'}}>
                        📅 {noticia.fecha_publicacion ? new Date(noticia.fecha_publicacion).toLocaleDateString() : 'Publicado'}
                      </small>
                      <Link to={`/paises/${paisSlug}/noticias/${noticia.slug}`} style={s.readLink}
                        onMouseEnter={e => e.currentTarget.style.color='#f472b6'}
                        onMouseLeave={e => e.currentTarget.style.color='#a855f7'}
                      >
                        Leer más →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div style={{display:'flex', justifyContent:'center', gap:'8px', marginTop:'40px'}}>
                <button onClick={() => setCurrentPage(p => Math.max(1,p-1))} disabled={currentPage===1} style={{...s.pageBtn, opacity: currentPage===1?0.4:1}}>← Anterior</button>
                {Array.from({length:totalPages},(_,i) => (
                  <button key={i+1} onClick={() => setCurrentPage(i+1)} style={{...s.pageBtn, background: currentPage===i+1 ? 'linear-gradient(135deg,#a855f7,#ec4899)' : 'rgba(255,255,255,0.06)'}}>
                    {i+1}
                  </button>
                ))}
                <button onClick={() => setCurrentPage(p => Math.min(totalPages,p+1))} disabled={currentPage===totalPages} style={{...s.pageBtn, opacity: currentPage===totalPages?0.4:1}}>Siguiente →</button>
              </div>
            )}
          </>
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
  filterCard: { display:'flex', gap:'16px', alignItems:'center', background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'16px', padding:'16px 20px', marginBottom:'24px' },
  searchInput: { flex:1, background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'10px', padding:'12px 16px', color:'white', fontSize:'14px', outline:'none', transition:'border-color 0.3s' },
  countBadge: { display:'flex', flexDirection:'column', alignItems:'center', background:'linear-gradient(135deg,#a855f7,#ec4899)', borderRadius:'12px', padding:'10px 20px', minWidth:'80px' },
  errorBox: { background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'12px', padding:'14px', color:'#fca5a5', marginBottom:'20px' },
  emptyBox: { background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.3)', borderRadius:'12px', padding:'20px', color:'#fcd34d', textAlign:'center', fontSize:'15px' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px,1fr))', gap:'24px' },
  card: { background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'20px', overflow:'hidden', transition:'all 0.3s cubic-bezier(0.34,1.56,0.64,1)', cursor:'pointer' },
  cardImage: { height:'200px', position:'relative', overflow:'hidden', background:'rgba(168,85,247,0.1)' },
  imagePlaceholder: { width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'48px', background:'linear-gradient(135deg,rgba(168,85,247,0.2),rgba(236,72,153,0.1))' },
  cardImageOverlay: { position:'absolute', inset:0, background:'linear-gradient(to top, rgba(13,1,24,0.8), transparent)' },
  cardBadge: { position:'absolute', bottom:'12px', left:'12px', background:'linear-gradient(135deg,#a855f7,#ec4899)', color:'white', padding:'4px 12px', borderRadius:'20px', fontSize:'12px', fontWeight:'700' },
  cardBody: { padding:'20px' },
  cardTitle: { color:'white', fontSize:'17px', fontWeight:'800', marginBottom:'8px', lineHeight:1.3 },
  cardText: { color:'rgba(255,255,255,0.5)', fontSize:'13px', lineHeight:1.6, marginBottom:'16px' },
  cardFooter: { display:'flex', justifyContent:'space-between', alignItems:'center' },
  readLink: { color:'#a855f7', fontWeight:'700', fontSize:'14px', textDecoration:'none', transition:'color 0.2s' },
  pageBtn: { padding:'10px 16px', borderRadius:'10px', border:'none', color:'white', fontWeight:'600', cursor:'pointer', transition:'all 0.2s', background:'rgba(255,255,255,0.06)' },
};