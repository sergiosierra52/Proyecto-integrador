import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function ParticlesBackground() {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const COLORS = ['#a855f7','#ec4899','#38bdf8','#fb923c','#f472b6','#818cf8'];
    const particles = Array.from({ length: 100 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 3 + 1.5,
      dx: (Math.random() - 0.5) * 0.7, dy: (Math.random() - 0.5) * 0.7,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.5 + 0.4,
      pulse: Math.random() * Math.PI * 2, baseR: 0,
    }));
    particles.forEach(p => p.baseR = p.r);

    function draw() {
      ctx.clearRect(0, 0, W, H);
      const mx = mouseRef.current.x, my = mouseRef.current.y;
      particles.forEach(p => {
        p.x += p.dx; p.y += p.dy; p.pulse += 0.025;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        const dist = Math.hypot(p.x - mx, p.y - my);
        if (dist < 130) {
          const angle = Math.atan2(p.y - my, p.x - mx);
          const force = (130 - dist) / 130;
          p.x += Math.cos(angle) * force * 3;
          p.y += Math.sin(angle) * force * 3;
        }
        const pR = p.baseR + Math.sin(p.pulse) * 1.2;
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, pR * 8);
        grd.addColorStop(0, p.color + 'cc'); grd.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.arc(p.x, p.y, pR * 8, 0, Math.PI * 2);
        ctx.fillStyle = grd; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, pR, 0, Math.PI * 2);
        ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha; ctx.fill(); ctx.globalAlpha = 1;
      });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i], p2 = particles[j];
          const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
          if (dist < 160) {
            const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
            grad.addColorStop(0, p1.color); grad.addColorStop(1, p2.color);
            ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = grad; ctx.globalAlpha = (1 - dist / 160) * 0.45;
            ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalAlpha = 1;
          }
        }
      }
      animRef.current = requestAnimationFrame(draw);
    }
    draw();
    const onResize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    const onMouse = (e) => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouse);
    return () => { cancelAnimationFrame(animRef.current); window.removeEventListener('resize', onResize); window.removeEventListener('mousemove', onMouse); };
  }, []);

  return <canvas ref={canvasRef} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0, pointerEvents: 'none' }}/>;
}

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [blockedSeconds, setBlockedSeconds] = useState(0);
  const [toast, setToast] = useState({ show: false, type: 'danger', message: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [borderAngle, setBorderAngle] = useState(0);

  // Animación del borde giratorio
  useEffect(() => {
    const interval = setInterval(() => {
      setBorderAngle(a => (a + 2) % 360);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isAuthenticated) navigate('/admin/dashboard', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!toast.show) return;
    const t = setTimeout(() => setToast(p => ({ ...p, show: false })), 5000);
    return () => clearTimeout(t);
  }, [toast.show, toast.message]);

  useEffect(() => {
    if (blockedSeconds <= 0) return;
    const t = setInterval(() => {
      setBlockedSeconds(prev => {
        if (prev <= 1) { clearInterval(t); setFailedAttempts(0); setForm({ username: '', password: '' }); closeToast(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [blockedSeconds]);

  function showToast(msg, type = 'danger') { setToast({ show: true, type, message: msg }); }
  function closeToast() { setToast(p => ({ ...p, show: false })); }
  function handleChange(e) {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (name === 'username') { setFailedAttempts(0); setBlockedSeconds(0); closeToast(); }
  }
  function getBlockedSecs(msg) { const m = msg.match(/(\d+)\s*segundos/i); return m ? Number(m[1]) : 10; }

  async function handleSubmit(e) {
    e.preventDefault();
    if (blockedSeconds > 0) return;
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al iniciar sesión';
      if (msg.includes('bloqueada temporalmente')) {
        const s = getBlockedSecs(msg); setBlockedSeconds(s); setFailedAttempts(3);
        showToast(`Cuenta bloqueada. Intenta en ${s}s.`, 'warning');
      } else if (msg.includes('Usuario o contraseña incorrectos')) {
        setFailedAttempts(prev => {
          const next = Math.min(prev + 1, 3);
          if (next >= 3) { setBlockedSeconds(10); showToast('Máximo de intentos. Espera 10s.', 'warning'); }
          else showToast(`Credenciales incorrectas. ${3 - next} intento(s) restantes.`, 'danger');
          return next;
        });
      } else showToast(msg, 'danger');
    } finally { setLoading(false); }
  }

  const isBlocked = blockedSeconds > 0;

  // Gradiente del borde giratorio con colores de la marca
  const borderGradient = `conic-gradient(from ${borderAngle}deg, #a855f7, #ec4899, #38bdf8, #fb923c, #a855f7)`;

  return (
    <div style={s.page}>
      <ParticlesBackground />

      <div style={{ ...s.orb, width: 600, height: 600, top: '-200px', left: '-200px', background: 'radial-gradient(circle,rgba(168,85,247,0.25),transparent 70%)', animationDuration: '12s' }} />
      <div style={{ ...s.orb, width: 500, height: 500, bottom: '-150px', right: '-150px', background: 'radial-gradient(circle,rgba(236,72,153,0.2),transparent 70%)', animationDuration: '10s', animationDelay: '2s' }} />

      {toast.show && (
        <div style={s.toastWrap}>
          <div style={{ ...s.toast, borderLeft: `4px solid ${toast.type === 'warning' ? '#f59e0b' : '#ef4444'}` }}>
            <span style={{ flex: 1, fontSize: '14px' }}>{toast.message}</span>
            <button onClick={closeToast} style={s.toastClose}>✕</button>
          </div>
        </div>
      )}

      {/* Wrapper con borde giratorio */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '3px',
          borderRadius: '30px',
          background: expanded ? borderGradient : `conic-gradient(from ${borderAngle}deg, #a855f7, #ec4899, #38bdf8, #a855f7)`,
          boxShadow: expanded
            ? '0 0 40px rgba(168,85,247,0.5), 0 0 80px rgba(236,72,153,0.3)'
            : '0 0 20px rgba(168,85,247,0.3), 0 0 40px rgba(56,189,248,0.2)',
          transition: 'all 0.6s cubic-bezier(0.34,1.56,0.64,1)',
          transform: expanded ? 'scale(1)' : 'scale(0.85)',
          cursor: expanded ? 'default' : 'pointer',
        }}
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => { if (!form.username && !form.password) setExpanded(false); }}
      >
        {/* Card interior */}
        <div style={{
          ...s.card,
          height: expanded ? 'auto' : '80px',
          overflow: 'hidden',
          transition: 'all 0.6s cubic-bezier(0.34,1.56,0.64,1)',
        }}>

          {/* Header siempre visible */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '14px', marginBottom: expanded ? '20px' : '0',
            transition: 'margin 0.4s',
          }}>
            <div style={{
              ...s.logoCircle,
              transform: expanded ? 'scale(1) rotate(0deg)' : 'scale(0.8) rotate(-10deg)',
              transition: 'all 0.5s cubic-bezier(0.34,1.56,0.64,1)',
            }}>🌎</div>
            <div>
              <div style={{ fontSize: expanded ? '16px' : '14px', fontWeight: '900', lineHeight: 1.2, transition: 'font-size 0.4s' }}>
                <span style={{ color: '#f472b6' }}>LA</span>
                <span style={{ color: 'white' }}>TINOAMÉRICA</span>
              </div>
              <div style={{ fontSize: expanded ? '16px' : '14px', fontWeight: '900', lineHeight: 1.2, transition: 'font-size 0.4s' }}>
                <span style={{ color: '#a855f7' }}>CO</span>
                <span style={{ color: 'white' }}>MPARTE</span>
              </div>
            </div>
          </div>

          {/* Contenido expandible */}
          <div style={{
            opacity: expanded ? 1 : 0,
            transform: expanded ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.5s ease 0.1s',
            pointerEvents: expanded ? 'auto' : 'none',
          }}>
            <div style={s.divider} />

            <h2 style={s.title}>Panel CMS</h2>
            <p style={s.subtitle}>Accede con tu usuario asignado</p>

            {failedAttempts > 0 && !isBlocked && (
              <div style={s.attemptsBadge}>⚠️ {failedAttempts}/3 intentos fallidos</div>
            )}
            {isBlocked && (
              <div style={s.blockedBadge}>🔒 Bloqueado por <strong>{blockedSeconds}s</strong></div>
            )}

            <form onSubmit={handleSubmit} style={s.form}>
              <div style={s.inputWrap}>
                <span style={s.inputIcon}>👤</span>
                <input
                  type="text" name="username" value={form.username}
                  onChange={handleChange} placeholder="Usuario"
                  disabled={isBlocked} required style={s.input}
                  onFocus={e => { e.target.style.borderColor = '#a855f7'; e.target.style.boxShadow = '0 0 0 3px rgba(168,85,247,0.25)'; e.target.style.background = 'rgba(255,255,255,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; e.target.style.background = 'rgba(255,255,255,0.08)'; }}
                />
              </div>

              <div style={s.inputWrap}>
                <span style={s.inputIcon}>🔑</span>
                <input
                  type={showPassword ? 'text' : 'password'} name="password" value={form.password}
                  onChange={handleChange} placeholder="Contraseña"
                  disabled={isBlocked} required style={{ ...s.input, paddingRight: '48px' }}
                  onFocus={e => { e.target.style.borderColor = '#a855f7'; e.target.style.boxShadow = '0 0 0 3px rgba(168,85,247,0.25)'; e.target.style.background = 'rgba(255,255,255,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; e.target.style.background = 'rgba(255,255,255,0.08)'; }}
                />
                <button type="button" onClick={() => setShowPassword(p => !p)} style={s.eyeBtn}>
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>

              <button type="submit" disabled={loading || isBlocked} style={{
                ...s.btn,
                opacity: loading || isBlocked ? 0.65 : 1,
                cursor: loading || isBlocked ? 'not-allowed' : 'pointer',
              }}
                onMouseEnter={e => { if (!loading && !isBlocked) { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 18px 45px rgba(168,85,247,0.7)'; } }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(168,85,247,0.4)'; }}
              >
                {isBlocked ? `🔒 Espera ${blockedSeconds}s` : loading ? '⏳ Ingresando...' : 'Ingresar al CMS →'}
              </button>

              <div style={s.links}>
                <Link to="/admin/forgot-password" style={s.link}
                  onMouseEnter={e => e.target.style.color = '#a855f7'}
                  onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.4)'}
                >¿Olvidaste tu contraseña?</Link>
                <Link to="/" style={s.link}
                  onMouseEnter={e => e.target.style.color = '#ec4899'}
                  onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.4)'}
                >← Volver al portal</Link>
              </div>
            </form>
          </div>

          {/* Hint cuando está colapsado */}
          {!expanded && (
            <div style={{
              position: 'absolute', bottom: '12px', left: '50%',
              transform: 'translateX(-50%)',
              color: 'rgba(255,255,255,0.4)',
              fontSize: '11px', letterSpacing: '2px',
              whiteSpace: 'nowrap',
              animation: 'blink 2s ease infinite',
            }}>
              ● ACERCA EL MOUSE ●
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes orbFloat {
          0%,100% { transform: scale(1) translate(0,0); }
          33% { transform: scale(1.08) translate(15px,-20px); }
          66% { transform: scale(0.95) translate(-10px,15px); }
        }
        @keyframes blink {
          0%,100% { opacity: 0.3; }
          50% { opacity: 0.8; }
        }
        input::placeholder { color: rgba(255,255,255,0.3) !important; }
        input:disabled { opacity:0.5; cursor:not-allowed; }
      `}</style>
    </div>
  );
}

const s = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg, #0d0118 0%, #1a0533 35%, #0f0a2e 70%, #080412 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: "'Segoe UI', sans-serif",
    position: 'relative', overflow: 'hidden',
  },
  orb: {
    position: 'absolute', borderRadius: '50%',
    animation: 'orbFloat ease-in-out infinite',
    pointerEvents: 'none',
  },
  card: {
    background: 'rgba(15,10,46,0.95)',
    backdropFilter: 'blur(30px)',
    WebkitBackdropFilter: 'blur(30px)',
    borderRadius: '28px',
    padding: '28px 36px',
    width: '380px',
    position: 'relative',
    minHeight: '80px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  logoCircle: {
    width: '52px', height: '52px', borderRadius: '50%',
    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '26px', flexShrink: 0,
    boxShadow: '0 6px 20px rgba(168,85,247,0.5)',
  },
  divider: {
    height: '1px',
    background: 'linear-gradient(90deg, transparent, rgba(168,85,247,0.6), rgba(236,72,153,0.6), transparent)',
    marginBottom: '20px',
  },
  title: { color: 'white', fontSize: '24px', fontWeight: '800', textAlign: 'center', margin: '0 0 6px' },
  subtitle: { color: 'rgba(255,255,255,0.45)', textAlign: 'center', fontSize: '14px', marginBottom: '20px' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  inputWrap: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: '14px', fontSize: '16px', zIndex: 1, pointerEvents: 'none' },
  input: {
    width: '100%', padding: '13px 14px 13px 44px',
    background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '14px', color: 'white', fontSize: '15px',
    outline: 'none', transition: 'all 0.3s', boxSizing: 'border-box',
  },
  eyeBtn: { position: 'absolute', right: '14px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', padding: 0, zIndex: 1 },
  btn: {
    padding: '14px',
    background: 'linear-gradient(135deg, #a855f7, #ec4899)',
    border: 'none', borderRadius: '14px', color: 'white',
    fontSize: '15px', fontWeight: '700',
    transition: 'all 0.3s',
    boxShadow: '0 6px 20px rgba(168,85,247,0.4)',
    marginTop: '4px',
  },
  links: { display: 'flex', justifyContent: 'space-between', marginTop: '4px' },
  link: { color: 'rgba(255,255,255,0.4)', fontSize: '13px', textDecoration: 'none', transition: 'color 0.2s' },
  attemptsBadge: { background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '10px', padding: '10px 14px', color: '#fca5a5', fontSize: '13px', textAlign: 'center', marginBottom: '8px' },
  blockedBadge: { background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '10px', padding: '10px 14px', color: '#fcd34d', fontSize: '13px', textAlign: 'center', marginBottom: '8px' },
  toastWrap: { position: 'fixed', top: '20px', right: '20px', zIndex: 9999 },
  toast: { background: 'rgba(13,1,24,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '14px 18px', color: 'white', display: 'flex', alignItems: 'center', gap: '12px', minWidth: '300px', backdropFilter: 'blur(10px)' },
  toastClose: { background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', fontSize: '16px', padding: 0 },
};