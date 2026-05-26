import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

const paisesMap = {
  argentina: { id:1, nombre:'Argentina', emoji:'🇦🇷' },
  chile: { id:2, nombre:'Chile', emoji:'🇨🇱' },
  ecuador: { id:3, nombre:'Ecuador', emoji:'🇪🇨' },
};

const initialForm = { nombre:'', correo:'', telefono:'', finalidad:'', mensaje:'' };

export default function ContactoPage() {
  const { paisSlug } = useParams();
  const pais = paisesMap[paisSlug] || paisesMap.argentina;
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { if (paisSlug) localStorage.setItem('publicCountry', paisSlug); }, [paisSlug]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
  }

  function validateForm() {
    if (!form.nombre.trim()) return 'El nombre es obligatorio';
    if (!form.correo.trim()) return 'El correo es obligatorio';
    if (!form.telefono.trim()) return 'El teléfono es obligatorio';
    if (!form.finalidad.trim()) return 'La finalidad es obligatoria';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo)) return 'Correo inválido';
    if (form.telefono.length < 7) return 'El teléfono debe tener al menos 7 caracteres';
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(''); setError(''); setLoading(true);
    try {
      const err = validateForm();
      if (err) { setError(err); setLoading(false); return; }
      await axiosClient.post('/solicitudes/public', { pais_id:pais.id, ...form });
      setMessage(`✅ Solicitud enviada correctamente para ${pais.nombre}. Nuestro equipo te contactará pronto.`);
      setForm(initialForm);
    } catch (err) {
      setError(err.response?.data?.error || 'No fue posible enviar la solicitud.');
    } finally { setLoading(false); }
  }

  return (
    <div style={s.page}>
      <div style={{...s.orb, width:400, height:400, top:'-100px', left:'-100px', background:'radial-gradient(circle, rgba(147,51,234,0.25), transparent 70%)'}}/>
      <div style={{...s.orb, width:350, height:350, bottom:'-80px', right:'-80px', background:'radial-gradient(circle, rgba(236,72,153,0.2), transparent 70%)'}}/>

      {/* Hero */}
      <div style={s.hero}>
        <div style={s.heroOrb}/>
        <span style={s.badge}>📬 Solicitudes públicas</span>
        <h1 style={s.heroTitle}>Contáctanos en <span style={s.gradient}>{pais.nombre} {pais.emoji}</span></h1>
        <p style={s.heroSub}>Cuéntanos cómo podemos apoyarte. Tu solicitud será registrada y gestionada por el equipo correspondiente.</p>
      </div>

      {/* Contenido */}
      <div style={s.content}>
        <div style={s.infoCard}>
          <div style={s.infoIcon}>📮</div>
          <h2 style={{color:'white', fontWeight:'800', marginBottom:'12px'}}>Estamos para orientarte</h2>
          <p style={{color:'rgba(255,255,255,0.7)', lineHeight:1.7, marginBottom:'28px'}}>
            Completa el formulario con tus datos. Esta información permitirá clasificar tu solicitud y dar seguimiento desde el CMS.
          </p>
          {[
            { icon:'📍', label:'País seleccionado', value: `${pais.nombre} ${pais.emoji}` },
            { icon:'🛡️', label:'Gestión', value:'Seguimiento administrativo' },
            { icon:'⏳', label:'Estado inicial', value:'Pendiente' },
          ].map((item, i) => (
            <div key={i} style={s.infoItem}>
              <span style={{fontSize:'20px'}}>{item.icon}</span>
              <div>
                <div style={{color:'rgba(255,255,255,0.5)', fontSize:'12px'}}>{item.label}</div>
                <div style={{color:'white', fontWeight:'700'}}>{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={s.formCard}>
          <h2 style={{color:'white', fontWeight:'800', marginBottom:'6px'}}>Enviar solicitud</h2>
          <p style={{color:'rgba(255,255,255,0.5)', marginBottom:'24px', fontSize:'14px'}}>Los campos marcados son necesarios para poder contactarte.</p>

          {message && <div style={s.successBox}>{message}</div>}
          {error && <div style={s.errorBox}>{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={s.formGrid}>
              {[
                { label:'Nombre completo', name:'nombre', type:'text', placeholder:'Ejemplo: Carlos Ramírez' },
                { label:'Correo electrónico', name:'correo', type:'email', placeholder:'correo@ejemplo.com' },
                { label:'Teléfono', name:'telefono', type:'text', placeholder:'3001234567' },
              ].map(field => (
                <div key={field.name}>
                  <label style={s.label}>{field.label}</label>
                  <input type={field.type} name={field.name} value={form[field.name]} onChange={handleChange} placeholder={field.placeholder} required style={s.input}
                    onFocus={e => { e.target.style.borderColor='#a855f7'; e.target.style.boxShadow='0 0 0 3px rgba(168,85,247,0.15)'; }}
                    onBlur={e => { e.target.style.borderColor='rgba(255,255,255,0.1)'; e.target.style.boxShadow='none'; }}
                  />
                </div>
              ))}

              <div>
                <label style={s.label}>Finalidad</label>
                <select name="finalidad" value={form.finalidad} onChange={handleChange} required style={s.input}
                  onFocus={e => e.target.style.borderColor='#a855f7'}
                  onBlur={e => e.target.style.borderColor='rgba(255,255,255,0.1)'}
                >
                  <option value="">Seleccione una opción</option>
                  <option value="Servicio">Servicio</option>
                  <option value="Programa EDIFICA">Programa EDIFICA</option>
                  <option value="Shows y conferencias">Shows y conferencias</option>
                </select>
              </div>
            </div>

            <div style={{marginTop:'16px'}}>
              <label style={s.label}>Mensaje</label>
              <textarea name="mensaje" rows="5" value={form.mensaje} onChange={handleChange} placeholder="Cuéntanos brevemente tu necesidad..." style={{...s.input, resize:'vertical'}}
                onFocus={e => { e.target.style.borderColor='#a855f7'; e.target.style.boxShadow='0 0 0 3px rgba(168,85,247,0.15)'; }}
                onBlur={e => { e.target.style.borderColor='rgba(255,255,255,0.1)'; e.target.style.boxShadow='none'; }}
              />
            </div>

            <button type="submit" disabled={loading} style={{
              ...s.submitBtn,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
              onMouseEnter={e => { if(!loading){ e.target.style.transform='translateY(-3px)'; e.target.style.boxShadow='0 15px 40px rgba(168,85,247,0.5)'; }}}
              onMouseLeave={e => { e.target.style.transform='translateY(0)'; e.target.style.boxShadow='0 8px 20px rgba(168,85,247,0.3)'; }}
            >
              {loading ? '⏳ Enviando...' : '📤 Enviar solicitud'}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes orbFloat { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08) translate(10px,-15px)} }
        input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.3) !important; }
        select option { background: #1a0533; color: white; }
      `}</style>
    </div>
  );
}

const s = {
  page: { minHeight:'100vh', background:'linear-gradient(160deg, #0d0118 0%, #1a0533 30%, #0f0a2e 60%, #080412 100%)', fontFamily:"'Segoe UI', sans-serif", position:'relative', overflow:'hidden' },
  orb: { position:'absolute', borderRadius:'50%', animation:'orbFloat 10s ease-in-out infinite', pointerEvents:'none' },
  hero: { textAlign:'center', padding:'70px 24px 50px', position:'relative', zIndex:1, background:'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(236,72,153,0.1))', borderBottom:'1px solid rgba(255,255,255,0.06)', overflow:'hidden' },
  heroOrb: { position:'absolute', width:'500px', height:'500px', borderRadius:'50%', background:'radial-gradient(circle, rgba(168,85,247,0.15), transparent 70%)', top:'-200px', left:'50%', transform:'translateX(-50%)', pointerEvents:'none' },
  badge: { display:'inline-block', background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.3)', color:'#c084fc', padding:'8px 20px', borderRadius:'20px', fontSize:'13px', fontWeight:'600', marginBottom:'20px' },
  heroTitle: { color:'white', fontSize:'clamp(28px,5vw,48px)', fontWeight:'900', margin:'0 0 12px' },
  gradient: { background:'linear-gradient(135deg,#f472b6,#a855f7)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' },
  heroSub: { color:'rgba(255,255,255,0.5)', fontSize:'15px', maxWidth:'600px', margin:'0 auto' },
  content: { display:'grid', gridTemplateColumns:'1fr 1.5fr', gap:'24px', maxWidth:'1100px', margin:'0 auto', padding:'40px 24px 80px', position:'relative', zIndex:1 },
  infoCard: { background:'linear-gradient(135deg, rgba(168,85,247,0.15), rgba(236,72,153,0.1))', border:'1px solid rgba(168,85,247,0.2)', borderRadius:'24px', padding:'36px' },
  infoIcon: { width:'64px', height:'64px', borderRadius:'20px', background:'linear-gradient(135deg,#a855f7,#ec4899)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'28px', marginBottom:'20px', boxShadow:'0 8px 20px rgba(168,85,247,0.4)' },
  infoItem: { display:'flex', gap:'14px', alignItems:'flex-start', background:'rgba(255,255,255,0.06)', borderRadius:'14px', padding:'14px 18px', marginBottom:'12px' },
  formCard: { background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'24px', padding:'36px' },
  formGrid: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' },
  label: { display:'block', color:'rgba(255,255,255,0.7)', fontSize:'13px', fontWeight:'600', marginBottom:'6px' },
  input: { width:'100%', padding:'13px 16px', background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'12px', color:'white', fontSize:'14px', outline:'none', transition:'all 0.3s', boxSizing:'border-box', fontFamily:'inherit' },
  submitBtn: { marginTop:'24px', width:'100%', padding:'16px', background:'linear-gradient(135deg,#a855f7,#ec4899)', border:'none', borderRadius:'14px', color:'white', fontSize:'16px', fontWeight:'700', transition:'all 0.3s', boxShadow:'0 8px 20px rgba(168,85,247,0.3)' },
  successBox: { background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.3)', borderRadius:'12px', padding:'14px 18px', color:'#6ee7b7', marginBottom:'20px', fontSize:'14px' },
  errorBox: { background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'12px', padding:'14px 18px', color:'#fca5a5', marginBottom:'20px', fontSize:'14px' },
};