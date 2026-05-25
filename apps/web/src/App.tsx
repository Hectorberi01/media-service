import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { UploadZone } from './components/UploadZone';
import { MediaGrid } from './components/MediaGrid';
import { LoginPage } from './components/LoginPage';
import { MediaFile } from './types/media';

const AUTH_KEY = 'media_auth';

function useAuth() {
  const [authenticated, setAuthenticated] = useState(
    () => localStorage.getItem(AUTH_KEY) === '1',
  );

  function login() {
    localStorage.setItem(AUTH_KEY, '1');
    setAuthenticated(true);
  }

  function logout() {
    localStorage.removeItem(AUTH_KEY);
    setAuthenticated(false);
  }

  return { authenticated, login, logout };
}

export default function App() {
  const { authenticated, login, logout } = useAuth();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState<'upload' | 'gallery'>('upload');

  if (!authenticated) {
    return <LoginPage onLogin={login} />;
  }

  const handleUploaded = (_file: MediaFile) => {
    setRefreshTrigger((n) => n + 1);
    setActiveTab('gallery');
  };

  return (
    <div style={styles.root}>
      <Toaster position="top-right" />

      <header style={styles.header}>
        <div style={styles.headerContent}>
          <div style={styles.headerRow}>
            <div>
              <h1 style={styles.logo}>🗄️ Media Service</h1>
              <p style={styles.tagline}>Gérez vos images et documents</p>
            </div>
            <div style={styles.headerActions}>
              <a href="/api/docs" target="_blank" rel="noopener noreferrer" style={styles.docsBtn}>
                Swagger
              </a>
              <a href="/api/scalar" target="_blank" rel="noopener noreferrer" style={styles.docsBtn}>
                Scalar
              </a>
              <button onClick={logout} style={styles.logoutBtn}>
                Déconnexion
              </button>
            </div>
          </div>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(activeTab === 'upload' ? styles.tabActive : {}) }}
            onClick={() => setActiveTab('upload')}
          >
            📤 Uploader
          </button>
          <button
            style={{ ...styles.tab, ...(activeTab === 'gallery' ? styles.tabActive : {}) }}
            onClick={() => setActiveTab('gallery')}
          >
            🖼️ Galerie
          </button>
        </div>

        <div style={styles.content}>
          {activeTab === 'upload' ? (
            <section>
              <h2 style={styles.sectionTitle}>Uploader un fichier</h2>
              <UploadZone onUploaded={handleUploaded} />
            </section>
          ) : (
            <section>
              <h2 style={styles.sectionTitle}>Mes fichiers</h2>
              <MediaGrid refreshTrigger={refreshTrigger} />
            </section>
          )}
        </div>
      </main>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f3f4f6; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: { minHeight: '100vh', background: '#f3f4f6' },
  header: {
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    padding: '24px 0',
    color: '#fff',
  },
  headerContent: { maxWidth: 960, margin: '0 auto', padding: '0 24px' },
  headerRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  logo: { fontSize: 28, fontWeight: 800, letterSpacing: -0.5 },
  tagline: { fontSize: 14, opacity: 0.8, marginTop: 4 },
  headerActions: { display: 'flex', alignItems: 'center', gap: 8 },
  docsBtn: {
    padding: '7px 14px',
    borderRadius: 8,
    border: '1.5px solid rgba(255,255,255,0.35)',
    background: 'rgba(255,255,255,0.1)',
    color: '#fff',
    fontSize: 12,
    fontWeight: 500,
    cursor: 'pointer',
    textDecoration: 'none',
  },
  logoutBtn: {
    padding: '8px 16px',
    borderRadius: 8,
    border: '1.5px solid rgba(255,255,255,0.4)',
    background: 'transparent',
    color: '#fff',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
  main: { maxWidth: 960, margin: '0 auto', padding: '24px' },
  tabs: { display: 'flex', gap: 8, marginBottom: 20 },
  tab: {
    padding: '10px 20px',
    borderRadius: 8,
    border: '1px solid #e5e7eb',
    background: '#fff',
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 500,
    color: '#6b7280',
    transition: 'all 0.15s',
  },
  tabActive: {
    background: '#4f46e5',
    color: '#fff',
    border: '1px solid #4f46e5',
  },
  content: {
    background: '#fff',
    borderRadius: 12,
    padding: 24,
    border: '1px solid #e5e7eb',
  },
  sectionTitle: { fontSize: 18, fontWeight: 700, marginBottom: 20, color: '#111' },
};
