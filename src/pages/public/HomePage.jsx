import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

import ecuadorLogo from '../../assets/ECUADOR-LOGO.JPG';
import argentinaLogo from '../../assets/ARGENTINA-LOGO.JPG';
import chileLogo from '../../assets/CHILE-LOGO.JPG';
import latinoLogo from '../../assets/LATINOAMERICA-LOGO.JPG';

const countries = [
  { slug:'ecuador',  code:'EC', name:'Ecuador',   color:'#f472b6', glow:'rgba(244,114,182,0.5)', logo:ecuadorLogo,  logoText:'EC', label1:'ECUADOR',   label2:'COMPARTE', c1:'#e8234a',c2:'#f97316',c3:'#7c3aed',c4:'#38bdf8' },
  { slug:'argentina',code:'AR', name:'Argentina', color:'#fb923c', glow:'rgba(251,146,60,0.5)',  logo:argentinaLogo,logoText:'AR', label1:'ARGENTINA', label2:'COMPARTE', c1:'#e8234a',c2:'#f97316',c3:'#7c3aed',c4:'#38bdf8' },
  { slug:'chile',    code:'CH', name:'Chile',     color:'#38bdf8', glow:'rgba(56,189,248,0.5)',  logo:chileLogo,    logoText:'CH', label1:'CHILE',     label2:'COMPARTE', c1:'#e8234a',c2:'#f97316',c3:'#7c3aed',c4:'#38bdf8' },
];

const lc = { code:'LC', name:'Latinoamérica Comparte', color:'#a855f7', glow:'rgba(168,85,247,0.5)', logo:latinoLogo };

/* ══════════════════════════════════════════════════════════
   FONDO: Mapas de Latinoamérica flotando en neón
══════════════════════════════════════════════════════════ */

// Paths SVG simplificados de países latinoamericanos
const MAP_PATHS = [
  // Colombia
  "M60,20 L80,15 L95,25 L100,45 L90,60 L75,65 L60,55 L50,40 L55,28 Z",
  // Argentina (alargada)
  "M55,10 L70,8 L75,25 L72,50 L65,80 L55,95 L48,80 L45,50 L48,25 Z",
  // Brasil (grande)
  "M40,15 L80,10 L100,25 L110,50 L105,75 L90,85 L70,80 L50,70 L35,55 L30,35 Z",
  // Chile (muy alargada)
  "M52,5 L60,5 L63,25 L61,55 L58,85 L54,100 L50,85 L49,55 L50,25 Z",
  // México
  "M20,20 L70,15 L80,30 L75,45 L60,50 L40,48 L20,40 L10,30 Z",
  // Perú
  "M45,15 L70,18 L75,40 L65,65 L50,70 L38,55 L35,35 Z",
  // Venezuela
  "M30,20 L75,15 L85,30 L80,45 L60,50 L35,45 L25,35 Z",
  // Ecuador (pequeño)
  "M40,20 L65,18 L68,40 L55,50 L38,45 Z",
  // Bolivia
  "M38,18 L68,16 L72,45 L60,60 L40,58 L32,40 Z",
  // Paraguay
  "M35,20 L65,18 L68,42 L50,48 L32,42 Z",
];

const NEON_COLORS = [
  { stroke:'#00e5ff', shadow:'rgba(0,229,255,0.8)', fill:'rgba(0,229,255,0.04)' },
  { stroke:'#d946ef', shadow:'rgba(217,70,239,0.8)', fill:'rgba(217,70,239,0.04)' },
  { stroke:'#a855f7', shadow:'rgba(168,85,247,0.7)', fill:'rgba(168,85,247,0.04)' },
  { stroke:'#22d3ee', shadow:'rgba(34,211,238,0.7)', fill:'rgba(34,211,238,0.04)' },
  { stroke:'#e879f9', shadow:'rgba(232,121,249,0.7)', fill:'rgba(232,121,249,0.04)' },
];

const STAR_POINTS = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  size: i % 5 === 0 ? 3 : 1.5,
  color: i % 3 === 0 ? '#00e5ff' : i % 3 === 1 ? '#d946ef' : 'white',
  animation: `starTwinkle ${2 + Math.random() * 4}s ease-in-out infinite`,
  animationDelay: `${Math.random() * 5}s`,
  boxShadow: i % 5 === 0 ? `0 0 6px ${i % 2 === 0 ? '#00e5ff' : '#d946ef'}` : 'none',
}));

function NeonMapsBackground() {

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      pointerEvents: 'none',
      zIndex: 0,
      overflow: 'hidden',
    }}>
      <style>{`
        @keyframes mapFloat0  { 0%,100%{transform:translate(0px,0px) rotate(0deg)}  50%{transform:translate(18px,-22px) rotate(8deg)}  }
        @keyframes mapFloat1  { 0%,100%{transform:translate(0px,0px) rotate(0deg)}  50%{transform:translate(-15px,20px) rotate(-6deg)} }
        @keyframes mapFloat2  { 0%,100%{transform:translate(0px,0px) rotate(0deg)}  50%{transform:translate(22px,15px) rotate(10deg)}  }
        @keyframes mapFloat3  { 0%,100%{transform:translate(0px,0px) rotate(0deg)}  50%{transform:translate(-20px,-18px) rotate(-8deg)}  }
        @keyframes mapFloat4  { 0%,100%{transform:translate(0px,0px) rotate(0deg)}  50%{transform:translate(12px,25px) rotate(5deg)}  }
        @keyframes mapFloat5  { 0%,100%{transform:translate(0px,0px) rotate(0deg)}  50%{transform:translate(-25px,12px) rotate(-12deg)} }
        @keyframes mapPulse   { 0%,100%{opacity:0.55} 50%{opacity:0.95} }
        @keyframes starTwinkle{ 0%,100%{opacity:0;transform:scale(0)} 50%{opacity:1;transform:scale(1)} }
      `}</style>

      {/* Estrellas de fondo */}
      {STAR_POINTS.map((star) => (
        <div key={`star-${star.id}`} style={{
          position: 'absolute',
          left: star.left,
          top: star.top,
          width: star.size,
          height: star.size,
          borderRadius: '50%',
          background: star.color,
          animation: star.animation,
          animationDelay: star.animationDelay,
          boxShadow: star.boxShadow,
        }}/>
      ))}

      {/* Líneas de conexión tipo constelación */}
      <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:0.15 }}>
        {Array.from({length:12},(_,i)=>(
          <line key={i}
            x1={`${10+i*7}%`} y1={`${20+i*5}%`}
            x2={`${30+i*6}%`} y2={`${50+i*4}%`}
            stroke={i%2===0?'#00e5ff':'#d946ef'}
            strokeWidth="0.5"
            strokeDasharray="4 8"
          />
        ))}
      </svg>

      {/* Mapas neón flotantes */}
      {Array.from({length:32},(_,i)=>{
        const path = MAP_PATHS[i % MAP_PATHS.length];
        const color = NEON_COLORS[i % NEON_COLORS.length];
        const x = (i * 31.7) % 100;
        const y = (i * 19.3 + 5) % 100;
        const scale = 0.35 + (i % 5) * 0.18;
        const rotation = (i * 47) % 360;
        const duration = 8 + (i % 7) * 2;
        const delay = -(i * 1.3);
        const animNum = i % 6;

        return (
          <div key={i} style={{
            position:'absolute',
            left:`${x}%`,
            top:`${y}%`,
            animation:`mapFloat${animNum} ${duration}s ease-in-out infinite, mapPulse ${duration*0.7}s ease-in-out infinite`,
            animationDelay:`${delay}s`,
          }}>
            <svg
              width={110*scale}
              height={110*scale}
              viewBox="0 0 120 110"
              style={{ transform:`rotate(${rotation}deg)`, display:'block' }}
            >
              <defs>
                <filter id={`glow-${i}`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              <path
                d={path}
                fill={color.fill}
                stroke={color.stroke}
                strokeWidth={i%4===0 ? 1.8 : 1.2}
                filter={`url(#glow-${i})`}
                style={{
                  filter:`drop-shadow(0 0 4px ${color.stroke}) drop-shadow(0 0 8px ${color.shadow})`,
                }}
              />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   GLOBO
══════════════════════════════════════════════════════════ */
function GlobeCanvas() {
  const canvasRef = useRef(null);
  const angleRef = useRef(0);
  const animRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width = 600;
    const H = canvas.height = 600;
    const cx = W/2, cy = H/2, R = 220;
    const lonLines = 18, latLines = 12;

    function drawGlobe(angle) {
      ctx.clearRect(0,0,W,H);
      const glow = ctx.createRadialGradient(cx,cy,R*0.5,cx,cy,R*1.4);
      glow.addColorStop(0,'rgba(168,85,247,0.12)');
      glow.addColorStop(0.6,'rgba(168,85,247,0.06)');
      glow.addColorStop(1,'transparent');
      ctx.beginPath(); ctx.arc(cx,cy,R*1.4,0,Math.PI*2);
      ctx.fillStyle=glow; ctx.fill();

      const base = ctx.createRadialGradient(cx-60,cy-60,20,cx,cy,R);
      base.addColorStop(0,'rgba(168,85,247,0.18)');
      base.addColorStop(0.5,'rgba(99,102,241,0.1)');
      base.addColorStop(1,'rgba(8,4,18,0.4)');
      ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2);
      ctx.fillStyle=base; ctx.fill();

      ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2);
      ctx.strokeStyle='rgba(168,85,247,0.4)';
      ctx.lineWidth=1.5; ctx.stroke();

      ctx.save();
      ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.clip();

      for (let i=1; i<latLines; i++) {
        const lat=(i/latLines)*Math.PI-Math.PI/2;
        const y0=cy+R*Math.sin(lat);
        const rx=R*Math.cos(lat);
        if(rx<2) continue;
        ctx.beginPath();
        ctx.ellipse(cx,y0,rx,rx*0.15,0,0,Math.PI*2);
        ctx.strokeStyle=i===latLines/2?'rgba(168,85,247,0.6)':'rgba(168,85,247,0.2)';
        ctx.lineWidth=i===latLines/2?1.2:0.6;
        ctx.stroke();
      }

      for (let j=0; j<lonLines; j++) {
        const lon=(j/lonLines)*Math.PI*2+angle;
        const cosLon=Math.cos(lon);
        if(cosLon<-0.1) continue;
        ctx.beginPath();
        for(let k=0;k<=60;k++){
          const lat2=(k/60)*Math.PI-Math.PI/2;
          const px=cx+R*Math.cos(lat2)*cosLon;
          const py=cy-R*Math.sin(lat2);
          k===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
        }
        const alpha=(cosLon+1)/2;
        ctx.strokeStyle=`rgba(168,85,247,${0.08+alpha*0.28})`;
        ctx.lineWidth=0.7; ctx.stroke();
      }
      ctx.restore();

      const shine=ctx.createRadialGradient(cx-80,cy-80,5,cx-50,cy-50,R*0.5);
      shine.addColorStop(0,'rgba(255,255,255,0.14)');
      shine.addColorStop(1,'transparent');
      ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2);
      ctx.fillStyle=shine; ctx.fill();
    }

    function animate() {
      angleRef.current += 0.004;
      drawGlobe(angleRef.current);
      animRef.current = requestAnimationFrame(animate);
    }
    animate();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <canvas ref={canvasRef} style={{
      position:'absolute',top:'50%',left:'50%',
      transform:'translate(-50%,-50%)',
      opacity:0.35,pointerEvents:'none',
      width:'600px',height:'600px',
    }}/>
  );
}

/* ══════════════════════════════════════════════════════════
   COUNTRY CARD
══════════════════════════════════════════════════════════ */
function CountryLogoCard({ c, hovered, onEnter, onLeave }) {
  const isHov = hovered === c.slug;
  return (
    <Link to={`/paises/${c.slug}/noticias`}
      onClick={() => localStorage.setItem('publicCountry', c.slug)}
      style={{textDecoration:'none'}}
      onMouseEnter={onEnter} onMouseLeave={onLeave}
    >
      <div style={{
        border:`1px solid ${isHov ? c.color : 'rgba(255,255,255,0.1)'}`,
        borderRadius:'24px', padding:'24px 20px 16px',
        display:'flex', flexDirection:'column', alignItems:'center',
        width:'160px',
        background: isHov ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
        boxShadow: isHov ? `0 20px 50px ${c.glow}` : '0 4px 20px rgba(0,0,0,0.3)',
        transform: isHov ? 'translateY(-12px) scale(1.06)' : 'translateY(0) scale(1)',
        transition:'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        backdropFilter:'blur(10px)', position:'relative', overflow:'hidden', cursor:'pointer',
      }}>
        <div style={{
          width:'90px', height:'90px', borderRadius:'50%',
          display:'flex', alignItems:'center', justifyContent:'center',
          marginBottom:'12px',
          boxShadow: isHov ? `0 0 20px ${c.glow}` : 'none',
          transition:'all 0.3s', position:'relative',
          background:`conic-gradient(from 180deg, ${c.c1}, ${c.c2}, ${c.c3}, ${c.c4})`,
          border:`2px solid rgba(255,255,255,0.06)`,
        }}>
          <div style={{
            width:'62px', height:'62px', borderRadius:'50%',
            background:'white', display:'flex', alignItems:'center', justifyContent:'center',
            overflow:'hidden', boxShadow:'inset 0 4px 10px rgba(0,0,0,0.08)'
          }}>
            <img src={c.logo} alt={`${c.name} logo`} style={{width:'86%',height:'86%',objectFit:'contain'}}/>
          </div>
        </div>
        <div style={{textAlign:'center'}}>
          <div style={{fontSize:'13px',fontWeight:'900',lineHeight:1.2,letterSpacing:'0.5px'}}>
            <span style={{color:c.c1}}>{c.label1.slice(0,2)}</span>
            <span style={{color:'white'}}>{c.label1.slice(2)}</span>
          </div>
          <div style={{fontSize:'11px',fontWeight:'800',lineHeight:1.4,letterSpacing:'0.5px'}}>
            <span style={{color:c.c3}}>CO</span>
            <span style={{color:'white'}}>MPARTE</span>
          </div>
        </div>
        <div style={{
          marginTop:'10px', color:c.color, fontSize:'12px', fontWeight:'700',
          opacity:isHov?1:0, transform:isHov?'translateY(0)':'translateY(4px)', transition:'all 0.3s',
        }}>Ver noticias →</div>
        <div style={{
          position:'absolute', bottom:0, left:0, right:0, height:'3px',
          background:`linear-gradient(90deg,${c.c1},${c.c2},${c.c3})`,
          opacity:isHov?1:0.3, transition:'opacity 0.3s', borderRadius:'0 0 24px 24px',
        }}/>
      </div>
    </Link>
  );
}

/* ══════════════════════════════════════════════════════════
   HOME PAGE
══════════════════════════════════════════════════════════ */
export default function HomePage() {
  const [hovered, setHovered] = useState(null);
  function saveCountry(slug) { localStorage.setItem('publicCountry', slug); }

  return (
    <div style={st.page}>
      <style>{`
        @keyframes orbFloat{0%,100%{transform:scale(1) translate(0,0)}33%{transform:scale(1.08) translate(15px,-20px)}66%{transform:scale(0.95) translate(-10px,15px)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:0.8}50%{opacity:1}}
        @keyframes mapFloat0{0%,100%{transform:translate(0px,0px) rotate(0deg)} 50%{transform:translate(18px,-22px) rotate(8deg)}}
        @keyframes mapFloat1{0%,100%{transform:translate(0px,0px) rotate(0deg)} 50%{transform:translate(-15px,20px) rotate(-6deg)}}
        @keyframes mapFloat2{0%,100%{transform:translate(0px,0px) rotate(0deg)} 50%{transform:translate(22px,15px) rotate(10deg)}}
        @keyframes mapFloat3{0%,100%{transform:translate(0px,0px) rotate(0deg)} 50%{transform:translate(-20px,-18px) rotate(-8deg)}}
        @keyframes mapFloat4{0%,100%{transform:translate(0px,0px) rotate(0deg)} 50%{transform:translate(12px,25px) rotate(5deg)}}
        @keyframes mapFloat5{0%,100%{transform:translate(0px,0px) rotate(0deg)} 50%{transform:translate(-25px,12px) rotate(-12deg)}}
        @keyframes mapPulse{0%,100%{opacity:0.55} 50%{opacity:0.95}}
        @keyframes starTwinkle{0%,100%{opacity:0;transform:scale(0)} 50%{opacity:1;transform:scale(1)}}
      `}</style>

      {/* ── FONDO NEÓN ── */}
      <NeonMapsBackground />

      {/* Orbes */}
      <div style={{...st.orb,width:500,height:500,top:'-150px',left:'-150px',background:'radial-gradient(circle,rgba(147,51,234,0.2),transparent 70%)',animationDuration:'12s'}}/>
      <div style={{...st.orb,width:400,height:400,bottom:'-100px',right:'-100px',background:'radial-gradient(circle,rgba(236,72,153,0.15),transparent 70%)',animationDuration:'10s',animationDelay:'2s'}}/>

      {/* Globo */}
      <div style={st.globeWrap}><GlobeCanvas/></div>

      {/* Hero */}
      <div style={st.hero}>
        <span style={st.badge}>✦ CMS público multipaís ✦</span>

        <h1 style={st.heroTitle}>
          Un propósito que<br/>
          <span style={st.gradient}>nació de Colombia</span>
        </h1>

        <p style={st.heroSub}>HOY INSPIRA A TODA LATINOAMÉRICA</p>

        {/* LC Card */}
        <div style={{display:'flex',justifyContent:'center',marginBottom:'28px'}}>
          <Link to="/proposito" style={{textDecoration:'none',color:'inherit'}}>
            <div style={{
              ...st.lcCard,
              boxShadow:hovered==='lc'?`0 25px 60px ${lc.glow}`:`0 8px 30px ${lc.glow}`,
              transform:hovered==='lc'?'scale(1.08)':'scale(1)',
            }} onMouseEnter={()=>setHovered('lc')} onMouseLeave={()=>setHovered(null)}>
              <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
                <div style={{width:'60px',height:'60px',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 6px 20px rgba(168,85,247,0.5)',overflow:'hidden',background:'conic-gradient(from 180deg,#a855f7,#f472b6,#ec4899)'}}>
                  <div style={{width:'44px',height:'44px',borderRadius:'50%',overflow:'hidden',background:'white',display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <img src={lc.logo} alt="Latinoamérica logo" style={{width:'86%',height:'86%',objectFit:'contain'}}/>
                  </div>
                </div>
                <div>
                  <div style={{fontSize:'14px',fontWeight:'900',letterSpacing:'0.5px'}}>
                    <span style={{color:'#f472b6'}}>LA</span><span style={{color:'white'}}>TINOAMÉRICA</span>
                  </div>
                  <div style={{fontSize:'14px',fontWeight:'900',letterSpacing:'0.5px'}}>
                    <span style={{color:'#a855f7'}}>CO</span><span style={{color:'white'}}>MPARTE</span>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Países */}
        <div style={st.countriesRow}>
          {countries.map(c => (
            <CountryLogoCard key={c.slug} c={c} hovered={hovered}
              onEnter={()=>setHovered(c.slug)} onLeave={()=>setHovered(null)}/>
          ))}
        </div>

        <p style={st.description}>
          Una red que une personas, empresas y comunidades para construir una región<br/>
          más humana, productiva y consciente.
        </p>

        <div style={st.actions}>
          <Link to="/paises/argentina/noticias" style={st.btnPrimary} onClick={()=>saveCountry('argentina')}
            onMouseEnter={e=>{e.currentTarget.style.transform='translateY(-3px)';e.currentTarget.style.boxShadow='0 10px 30px rgba(168,85,247,0.5)';}}
            onMouseLeave={e=>{e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='0 4px 15px rgba(168,85,247,0.3)';}}
          >Ver noticias →</Link>
          <Link to="/paises/argentina/solicitudes" style={st.btnOutline} onClick={()=>saveCountry('argentina')}
            onMouseEnter={e=>{e.currentTarget.style.background='rgba(255,255,255,0.1)';}}
            onMouseLeave={e=>{e.currentTarget.style.background='transparent';}}
          >Enviar solicitud</Link>
        </div>
      </div>
    </div>
  );
}

const st = {
  page:{minHeight:'100vh',background:'linear-gradient(160deg,#0d0118 0%,#1a0533 30%,#0f0a2e 60%,#080412 100%)',fontFamily:"'Segoe UI',sans-serif",position:'relative',overflow:'hidden'},
  orb:{position:'absolute',borderRadius:'50%',animation:'orbFloat ease-in-out infinite',pointerEvents:'none'},
  globeWrap:{position:'absolute',top:'50%',left:'50%',transform:'translate(-50%,-50%)',width:'600px',height:'600px',pointerEvents:'none',zIndex:0},
  hero:{display:'flex',flexDirection:'column',alignItems:'center',textAlign:'center',padding:'60px 24px 80px',position:'relative',zIndex:10,animation:'fadeUp 0.8s ease'},
  badge:{background:'rgba(168,85,247,0.15)',border:'1px solid rgba(168,85,247,0.3)',color:'#c084fc',padding:'8px 20px',borderRadius:'20px',fontSize:'13px',fontWeight:'600',letterSpacing:'1px',marginBottom:'28px',animation:'pulse 3s ease infinite'},
  heroTitle:{color:'white',fontSize:'clamp(32px,5vw,60px)',fontWeight:'900',lineHeight:1.15,marginBottom:'16px',textTransform:'uppercase',letterSpacing:'-1px'},
  gradient:{background:'linear-gradient(135deg,#f472b6,#a855f7,#38bdf8)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text'},
  heroSub:{color:'rgba(255,255,255,0.5)',fontSize:'14px',fontWeight:'600',letterSpacing:'3px',marginBottom:'48px'},
  lcCard:{background:'rgba(168,85,247,0.1)',border:'2px solid rgba(168,85,247,0.3)',borderRadius:'24px',padding:'20px 32px',display:'flex',flexDirection:'column',alignItems:'center',gap:'6px',cursor:'pointer',transition:'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',backdropFilter:'blur(10px)'},
  countriesRow:{display:'flex',gap:'20px',justifyContent:'center',flexWrap:'wrap',marginBottom:'48px'},
  description:{color:'rgba(255,255,255,0.45)',fontSize:'15px',lineHeight:1.7,marginBottom:'36px',maxWidth:'560px'},
  actions:{display:'flex',gap:'16px',flexWrap:'wrap',justifyContent:'center'},
  btnPrimary:{background:'linear-gradient(135deg,#a855f7,#ec4899)',color:'white',textDecoration:'none',padding:'14px 32px',borderRadius:'14px',fontSize:'15px',fontWeight:'700',transition:'all 0.3s',boxShadow:'0 4px 15px rgba(168,85,247,0.3)'},
  btnOutline:{background:'transparent',color:'white',textDecoration:'none',padding:'14px 32px',borderRadius:'14px',fontSize:'15px',fontWeight:'600',border:'1px solid rgba(255,255,255,0.2)',transition:'all 0.3s'},
};