import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { GraduationCap, Eye, EyeOff, LogIn, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

// ══════════════════════════════════════════════════════════════════════════════
// BG 1: Particle Network
// ══════════════════════════════════════════════════════════════════════════════
function ParticleNetwork() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let id;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const palette = ['99,102,241', '139,92,246', '34,211,238', '168,85,247'];
    const nodes = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 2 + 1, alpha: Math.random() * 0.5 + 0.3,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 140) {
            ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = `rgba(139,92,246,${(1 - d / 140) * 0.25})`; ctx.lineWidth = 0.8; ctx.stroke();
          }
        }
      }
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.color},${n.alpha})`; ctx.fill();
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(id); };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" style={{ zIndex: 0, backgroundColor: '#030712' }} />;
}

// ══════════════════════════════════════════════════════════════════════════════
// BG 2: Matrix Rain
// ══════════════════════════════════════════════════════════════════════════════
function MatrixRain() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let id;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const cols = Math.floor(canvas.width / 20);
    const drops = Array.from({ length: cols }, () => Math.random() * -100);
    const chars = 'アイウエオカキクケコサシスセソABCDEFGHIJKLMN0123456789@#$%&*PYTHON REACT NODE SQL';
    const draw = () => {
      ctx.fillStyle = 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = '14px monospace';
      drops.forEach((y, i) => {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const bright = Math.random() > 0.97;
        ctx.fillStyle = bright ? '#ffffff' : `hsl(${140 + Math.random() * 30}, 100%, ${50 + Math.random() * 20}%)`;
        ctx.fillText(char, i * 20, y * 20);
        if (y * 20 > canvas.height && Math.random() > 0.975) drops[i] = 0;
        else drops[i]++;
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" style={{ zIndex: 0, backgroundColor: '#000' }} />;
}

// ══════════════════════════════════════════════════════════════════════════════
// BG 3: Floating Bubbles
// ══════════════════════════════════════════════════════════════════════════════
function FloatingBubbles() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let id;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const bubbles = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width,
      y: canvas.height + Math.random() * 100,
      r: Math.random() * 30 + 10,
      speed: Math.random() * 1.5 + 0.4,
      drift: (Math.random() - 0.5) * 0.5,
      hue: Math.random() * 60 + 200,
      alpha: Math.random() * 0.3 + 0.05,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      bubbles.forEach(b => {
        b.y -= b.speed; b.x += b.drift;
        if (b.y + b.r < 0) { b.y = canvas.height + b.r; b.x = Math.random() * canvas.width; }
        const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
        g.addColorStop(0, `hsla(${b.hue},80%,80%,${b.alpha * 2})`);
        g.addColorStop(0.5, `hsla(${b.hue},70%,60%,${b.alpha})`);
        g.addColorStop(1, `hsla(${b.hue},60%,40%,0)`);
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = `hsla(${b.hue},80%,80%,${b.alpha * 1.5})`; ctx.lineWidth = 0.8; ctx.stroke();
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg,#0f0c29,#302b63,#24243e)', zIndex: 0 }}>
      <canvas ref={ref} className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// BG 4: Starfield Warp
// ══════════════════════════════════════════════════════════════════════════════
function Starfield() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let id;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const stars = Array.from({ length: 200 }, () => ({
      x: (Math.random() - 0.5) * canvas.width,
      y: (Math.random() - 0.5) * canvas.height,
      z: Math.random() * canvas.width,
    }));
    const draw = () => {
      ctx.fillStyle = 'rgba(0,0,4,0.2)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.z -= 4;
        if (s.z <= 0) { s.x = (Math.random() - 0.5) * canvas.width; s.y = (Math.random() - 0.5) * canvas.height; s.z = canvas.width; }
        const sx = (s.x / s.z) * canvas.width + cx;
        const sy = (s.y / s.z) * canvas.height + cy;
        const size = Math.max(0.5, (1 - s.z / canvas.width) * 3);
        const bright = Math.floor((1 - s.z / canvas.width) * 255);
        ctx.beginPath(); ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${bright},${Math.floor(bright * 0.8)},255)`; ctx.fill();
      });
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full" style={{ zIndex: 0, backgroundColor: '#00000e' }} />;
}

// ══════════════════════════════════════════════════════════════════════════════
// BG 5: Geometric Waves
// ══════════════════════════════════════════════════════════════════════════════
function GeometricWaves() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let id, t = 0;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const draw = () => {
      ctx.fillStyle = 'rgba(5,5,20,0.15)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      const W = canvas.width, H = canvas.height;
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 12; col++) {
          const x = (col / 12) * W, y = (row / 8) * H;
          const size = 30 + Math.sin(t + col * 0.5 + row * 0.3) * 15;
          const hue = (t * 30 + col * 20 + row * 15) % 360;
          ctx.save(); ctx.translate(x + W / 24, y + H / 16);
          ctx.rotate(t * 0.3 + col * 0.2 + row * 0.15);
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
          }
          ctx.closePath();
          ctx.strokeStyle = `hsla(${hue},80%,60%,0.3)`; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.restore();
        }
      }
      t += 0.015;
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,#050514,#0d0d2b,#050514)', zIndex: 0 }}>
      <canvas ref={ref} className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// BG Registry
// ══════════════════════════════════════════════════════════════════════════════
const BACKGROUNDS = [
  { id: 'particles', label: '🕸️ Particles', component: ParticleNetwork },
  { id: 'matrix',   label: '🟩 Matrix',    component: MatrixRain },
  { id: 'bubbles',  label: '🫧 Bubbles',   component: FloatingBubbles },
  { id: 'starfield',label: '⭐ Starfield', component: Starfield },
  { id: 'geometric',label: '🔷 Geometric', component: GeometricWaves },
];

const BADGES = [
  { text: '🎓 Placements', x: '8%',  y: '15%', delay: '0s'   },
  { text: '💼 Internships',x: '75%', y: '10%', delay: '1.2s' },
  { text: '📊 Analytics',  x: '5%',  y: '72%', delay: '2s'   },
  { text: '🏢 Companies',  x: '80%', y: '68%', delay: '0.6s' },
  { text: '🚀 Careers',    x: '50%', y: '88%', delay: '1.8s' },
  { text: '📄 Resumes',    x: '18%', y: '85%', delay: '3s'   },
  { text: '🎯 Interviews', x: '70%', y: '30%', delay: '2.5s' },
];

// ══════════════════════════════════════════════════════════════════════════════
// Login Page
// ══════════════════════════════════════════════════════════════════════════════
export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bgIdx, setBgIdx] = useState(0);

  const demoAdmins    = [{ name: 'Default Admin', email: 'admin@college.edu', password: 'admin123' }];
  const demoStudents  = [{ name: 'Rahul Sharma (CS, Y3)', email: 'rahul@student.edu', password: 'student123' }];
  const demoCompanies = [
    { name: 'TechCorp Solutions', email: 'hr@techcorp.com', password: 'company123' },
    { name: 'InnovateTech', email: 'careers@innovatetech.com', password: 'company123' },
    { name: 'DataDriven Inc', email: 'jobs@datadriven.com', password: 'company123' },
    { name: 'CloudBase Systems', email: 'hr@cloudbase.io', password: 'company123' },
    { name: 'FinTech Pro', email: 'talent@fintechpro.com', password: 'company123' },
  ];

  const doLogin = async (email, password) => {
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'student') navigate('/student');
      else navigate('/company');
    } catch (err) { toast.error(err.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  const handleSubmit = (e) => { e.preventDefault(); if (!form.email || !form.password) { toast.error('Please fill all fields'); return; } doLogin(form.email, form.password); };
  const quickLogin = (email, password) => { setForm({ email, password }); doLogin(email, password); };

  const BgComponent = BACKGROUNDS[bgIdx].component;
  const prev = () => setBgIdx(i => (i - 1 + BACKGROUNDS.length) % BACKGROUNDS.length);
  const next = () => setBgIdx(i => (i + 1) % BACKGROUNDS.length);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">

      {/* Animated Background */}
      <BgComponent key={bgIdx} />

      {/* Floating badges (hidden for matrix — too busy) */}
      {bgIdx !== 1 && (
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 2 }}>
          {BADGES.map(b => (
            <div key={b.text} className="absolute text-xs font-medium px-3 py-1.5 rounded-full border"
              style={{ left: b.x, top: b.y, color: 'rgba(167,139,250,0.8)', borderColor: 'rgba(139,92,246,0.25)', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(8px)', animation: `floatBadge 5s ease-in-out infinite`, animationDelay: b.delay }}>
              {b.text}
            </div>
          ))}
        </div>
      )}

      {/* BG Switcher */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-50" style={{ zIndex: 50 }}>
        <button onClick={prev} className="w-7 h-7 rounded-full bg-black/40 border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all backdrop-blur-sm">
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <div className="flex gap-1.5 items-center bg-black/40 border border-white/10 rounded-full px-3 py-1.5 backdrop-blur-sm">
          <span className="text-[10px] text-gray-300">{BACKGROUNDS[bgIdx].label}</span>
          {BACKGROUNDS.map((_, i) => (
            <button key={i} onClick={() => setBgIdx(i)}
              className={`w-1.5 h-1.5 rounded-full transition-all ${i === bgIdx ? 'bg-violet-400 scale-125' : 'bg-gray-600 hover:bg-gray-400'}`} />
          ))}
        </div>
        <button onClick={next} className="w-7 h-7 rounded-full bg-black/40 border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all backdrop-blur-sm">
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <style>{`
        @keyframes floatBadge {
          0%,100% { transform:translateY(0) scale(1); opacity:.7; }
          50% { transform:translateY(-10px) scale(1.04); opacity:1; }
        }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(24px); }
          to   { opacity:1; transform:translateY(0); }
        }
        .login-card { animation: fadeUp 0.6s ease both; }
      `}</style>

      {/* Login Card */}
      <div className="relative w-full max-w-md login-card" style={{ zIndex: 10 }}>
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ boxShadow: '0 0 40px rgba(139,92,246,0.5)' }}>
            <GraduationCap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">Welcome Back</h1>
          <p className="text-gray-400 mt-2">Sign in to Placement Portal</p>
        </div>

        {/* Quick Demo */}
        <div className="mb-5 p-4 rounded-2xl border" style={{ background: 'rgba(10,10,20,0.85)', backdropFilter: 'blur(20px)', borderColor: 'rgba(139,92,246,0.2)' }}>
          <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider mb-3">Quick Demo Login</p>
          <div className="grid grid-cols-3 gap-2">
            <select value="" onChange={e => { const x = demoAdmins.find(a => a.email === e.target.value); if (x) quickLogin(x.email, x.password); }}
              className="select text-xs py-2 bg-purple-900/20 border-purple-800/40 text-purple-300 rounded-xl cursor-pointer" disabled={loading}>
              <option value="" className="bg-gray-900">🔑 Admin</option>
              {demoAdmins.map(a => <option key={a.email} value={a.email} className="bg-gray-900">{a.name}</option>)}
            </select>
            <select value="" onChange={e => { const x = demoStudents.find(s => s.email === e.target.value); if (x) quickLogin(x.email, x.password); }}
              className="select text-xs py-2 bg-blue-900/20 border-blue-800/40 text-blue-300 rounded-xl cursor-pointer" disabled={loading}>
              <option value="" className="bg-gray-900">🎓 Student</option>
              {demoStudents.map(s => <option key={s.email} value={s.email} className="bg-gray-900">{s.name}</option>)}
            </select>
            <select value="" onChange={e => { const x = demoCompanies.find(c => c.email === e.target.value); if (x) quickLogin(x.email, x.password); }}
              className="select text-xs py-2 bg-emerald-900/20 border-emerald-800/40 text-emerald-300 rounded-xl cursor-pointer" disabled={loading}>
              <option value="" className="bg-gray-900">🏢 Company</option>
              {demoCompanies.map(c => <option key={c.email} value={c.email} className="bg-gray-900">{c.name}</option>)}
            </select>
          </div>
        </div>

        {/* Form */}
        <div className="p-6 rounded-2xl border" style={{ background: 'rgba(10,10,20,0.90)', backdropFilter: 'blur(24px)', borderColor: 'rgba(139,92,246,0.2)', boxShadow: '0 8px 60px rgba(99,102,241,0.12)' }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email Address</label>
              <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', boxShadow: '0 4px 24px rgba(139,92,246,0.35)' }}>
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <LogIn className="w-4 h-4" />}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-500 mt-4">
            Don't have an account? <Link to="/register" className="text-violet-400 hover:text-violet-300 font-medium">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
