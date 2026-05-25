import { useState, FormEvent } from 'react';

interface Props {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: Props) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password === (import.meta.env.VITE_CLIENT_ID ?? '')) {
      onLogin();
    } else {
      setError(true);
      setShaking(true);
      setPassword('');
      setTimeout(() => setShaking(false), 500);
    }
  }

  return (
    <div style={styles.root}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
      `}</style>

      <div style={styles.card}>
        <div style={styles.iconWrap}>
          <span style={styles.icon}>🗄️</span>
        </div>
        <h1 style={styles.title}>Media Service</h1>
        <p style={styles.subtitle}>Entrez le mot de passe pour accéder</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(false); }}
            placeholder="Mot de passe"
            autoFocus
            style={{
              ...styles.input,
              ...(error ? styles.inputError : {}),
              ...(shaking ? styles.inputShake : {}),
            }}
          />
          {error && <p style={styles.errorMsg}>Mot de passe incorrect</p>}
          <button type="submit" style={styles.button}>
            Connexion
          </button>
        </form>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    background: '#fff',
    borderRadius: 16,
    padding: '48px 40px',
    width: '100%',
    maxWidth: 380,
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 16,
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  icon: { fontSize: 30 },
  title: { fontSize: 24, fontWeight: 800, color: '#111', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: '#6b7280', marginBottom: 8 },
  form: { width: '100%', display: 'flex', flexDirection: 'column', gap: 12 },
  input: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: 8,
    border: '1.5px solid #e5e7eb',
    fontSize: 15,
    outline: 'none',
    transition: 'border-color 0.15s',
  },
  inputError: { borderColor: '#ef4444' },
  inputShake: { animation: 'shake 0.4s ease' },
  errorMsg: { fontSize: 13, color: '#ef4444', marginTop: -4 },
  button: {
    width: '100%',
    padding: '12px 0',
    borderRadius: 8,
    border: 'none',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    color: '#fff',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: 4,
  },
};
