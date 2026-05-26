import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function ForgotPasswordPage() {
  const { getSecurityQuestion, forgotPassword } = useAuth();

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState('');
  const [pregunta, setPregunta] = useState('');
  const [form, setForm] = useState({ respuesta: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleGetQuestion(event) {
    event.preventDefault();
    setError(''); setMessage(''); setLoading(true);
    try {
      const response = await getSecurityQuestion(username);
      setPregunta(response.pregunta_seguridad);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo consultar la pregunta');
    } finally { setLoading(false); }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleRecoverPassword(event) {
    event.preventDefault();
    setError(''); setMessage(''); setLoading(true);
    try {
      await forgotPassword(username, form.respuesta, form.newPassword);
      setMessage('Contraseña restaurada correctamente. Ya puedes iniciar sesión.');
      setForm({ respuesta: '', newPassword: '' });
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo restaurar la contraseña');
    } finally { setLoading(false); }
  }

  return (
    <main style={s.page}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes orbFloat { 0%,100%{transform:scale(1) translate(0,0)} 50%{transform:scale(1.1) translate(20px,-20px)} }
        @keyframes shimmer { 0%{background-position:0% 50%} 100%{background-position:200% 50%} }
        .fp-input {
          width: 100%;
          padding: 13px 16px;
          border-radius: 14px;
          background: rgba(255,255,255,0.07) !important;
          border: 1px solid rgba(255,255,255,0.15) !important;
          color: white !important;
          font-size: 15px;
          outline: none;
          box-sizing: border-box;
          transition: all 0.2s;
        }
        .fp-input::placeholder { color: rgba(255,255,255,0.35) !important; }
        .fp-input:focus {
          background: rgba(255,255,255,0.11) !important;
          border-color: #a855f7 !important;
          box-shadow: 0 0 0 3px rgba(168,85,247,0.18) !important;
        }
        .fp-btn {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          border: none;
          font-weight: 800;
          font-size: 15px;
          color: white;
          cursor: pointer;
          background: linear-gradient(135deg, #87007f, #c21887, #0d6efd);
          background-size: 200% 200%;
          animation: shimmer 3s linear infinite;
          box-shadow: 0 8px 24px rgba(194,24,135,0.35);
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }
        .fp-btn::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 45%;
          background: linear-gradient(to bottom, rgba(255,255,255,0.22), transparent);
          border-radius: 14px 14px 0 0;
          pointer-events: none;
        }
        .fp-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 14px 32px rgba(194,24,135,0.50); }
        .fp-btn:disabled { opacity: 0.65; cursor: not-allowed; animation: none; background: rgba(255,255,255,0.1); }
      `}</style>

      {/* Orbes de fondo */}
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0 }}>
        <div style={{ position:'absolute', width:500, height:500, top:'-150px', left:'-150px', borderRadius:'50%', background:'radial-gradient(circle,rgba(147,51,234,0.25),transparent 70%)', animation:'orbFloat 12s ease-in-out infinite' }}/>
        <div style={{ position:'absolute', width:400, height:400, bottom:'-100px', right:'-100px', borderRadius:'50%', background:'radial-gradient(circle,rgba(194,24,135,0.20),transparent 70%)', animation:'orbFloat 10s ease-in-out infinite', animationDelay:'2s' }}/>
        <div style={{ position:'absolute', width:300, height:300, top:'40%', right:'10%', borderRadius:'50%', background:'radial-gradient(circle,rgba(13,110,253,0.15),transparent 70%)', animation:'orbFloat 14s ease-in-out infinite', animationDelay:'4s' }}/>
      </div>

      {/* Card */}
      <div style={{ ...s.card, animation:'fadeUp 0.5s ease' }}>

        {/* Línea superior animada */}
        <div style={{ height:4, background:'linear-gradient(90deg,#87007f,#c21887,#0d6efd,#87007f)', backgroundSize:'200% 100%', animation:'shimmer 3s linear infinite', borderRadius:'22px 22px 0 0', margin:'-32px -32px 28px' }}/>

        {/* Ícono */}
        <div style={s.iconWrap}>🔐</div>

        {/* Volver */}
        <Link to="/admin/login" style={s.backLink}>← Volver al login</Link>

        <h2 style={s.title}>Recuperar contraseña</h2>
        <p style={s.subtitle}>Consulta tu pregunta de seguridad para restaurar el acceso.</p>

        {/* Alerts */}
        {message && (
          <div style={s.alertSuccess}>
            <span>✅</span> {message}
          </div>
        )}
        {error && (
          <div style={s.alertDanger}>
            <span>⚠️</span> {error}
          </div>
        )}

        {/* Step 1 — usuario */}
        {step === 1 && (
          <form onSubmit={handleGetQuestion}>
            <div style={s.fieldWrap}>
              <label style={s.label}>👤 Usuario</label>
              <input
                className="fp-input"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Escribe tu usuario..."
                required
              />
            </div>
            <button className="fp-btn" disabled={loading}>
              {loading ? '⏳ Consultando...' : '🔍 Consultar pregunta'}
            </button>
          </form>
        )}

        {/* Step 2 — respuesta + nueva contraseña */}
        {step === 2 && (
          <form onSubmit={handleRecoverPassword}>

            {/* Pregunta */}
            <div style={s.questionBox}>
              <div style={s.questionLabel}>🛡️ Pregunta de seguridad</div>
              <div style={s.questionText}>{pregunta}</div>
            </div>

            <div style={s.fieldWrap}>
              <label style={s.label}>💬 Respuesta</label>
              <input
                className="fp-input"
                name="respuesta"
                value={form.respuesta}
                onChange={handleChange}
                placeholder="Tu respuesta secreta..."
                required
              />
            </div>

            <div style={s.fieldWrap}>
              <label style={s.label}>🔑 Nueva contraseña</label>
              <input
                className="fp-input"
                type="password"
                name="newPassword"
                value={form.newPassword}
                onChange={handleChange}
                placeholder="Mínimo 8 caracteres..."
                required
              />
            </div>

            <button className="fp-btn" disabled={loading}>
              {loading ? '⏳ Restaurando...' : '✅ Restaurar contraseña'}
            </button>

            {/* Volver al paso 1 */}
            <button
              type="button"
              onClick={() => { setStep(1); setError(''); setMessage(''); }}
              style={s.backStepBtn}
            >
              ← Cambiar usuario
            </button>

          </form>
        )}

      </div>
    </main>
  );
}

const s = {
  page: {
    minHeight: '100vh',
    background: 'linear-gradient(160deg,#0d0118 0%,#1a0533 30%,#0f0a2e 60%,#080412 100%)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    fontFamily: 'system-ui,-apple-system,sans-serif',
    position: 'relative',
    overflow: 'hidden',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 22,
    padding: 32,
    backdropFilter: 'blur(20px)',
    boxShadow: '0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)',
    position: 'relative',
    zIndex: 1,
  },
  iconWrap: {
    fontSize: 40,
    marginBottom: 16,
    textAlign: 'center',
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    color: 'rgba(255,255,255,0.55)',
    textDecoration: 'none',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 12,
    transition: 'color 0.2s',
  },
  title: {
    color: '#ffffff',
    fontWeight: 900,
    fontSize: 'clamp(1.5rem,3vw,2rem)',
    margin: '0 0 8px',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 14,
    lineHeight: 1.6,
    margin: '0 0 24px',
  },
  alertSuccess: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '13px 16px',
    borderRadius: 14,
    background: 'rgba(16,185,129,0.12)',
    border: '1px solid rgba(16,185,129,0.30)',
    color: '#6ee7b7',
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 20,
  },
  alertDanger: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '13px 16px',
    borderRadius: 14,
    background: 'rgba(239,68,68,0.12)',
    border: '1px solid rgba(239,68,68,0.30)',
    color: '#fca5a5',
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 20,
  },
  fieldWrap: { marginBottom: 18 },
  label: {
    display: 'block',
    color: 'rgba(255,255,255,0.80)',
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 8,
    letterSpacing: '0.03em',
  },
  questionBox: {
    padding: '16px 18px',
    borderRadius: 14,
    background: 'rgba(168,85,247,0.12)',
    border: '1px solid rgba(168,85,247,0.30)',
    marginBottom: 20,
  },
  questionLabel: {
    color: '#c084fc',
    fontSize: 12,
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: 6,
  },
  questionText: {
    color: 'rgba(255,255,255,0.90)',
    fontSize: 15,
    fontWeight: 600,
    lineHeight: 1.5,
  },
  backStepBtn: {
    width: '100%',
    marginTop: 12,
    padding: '11px',
    borderRadius: 14,
    border: '1px solid rgba(255,255,255,0.14)',
    background: 'rgba(255,255,255,0.05)',
    color: 'rgba(255,255,255,0.65)',
    fontWeight: 700,
    fontSize: 14,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
};