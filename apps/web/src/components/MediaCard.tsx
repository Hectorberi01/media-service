import { useState } from 'react';
import { MediaFile } from '../types/media';
import { mediaService } from '../services/media.service';
import toast from 'react-hot-toast';

interface Props {
  file: MediaFile;
  onDeleted: (id: string) => void;
  onUpdated: (file: MediaFile) => void;
  onPreview?: () => void;
}

export function MediaCard({ file, onDeleted, onUpdated, onPreview }: Props) {
  const [copying, setCopying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const isImage = file.type === 'IMAGE';

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(file.url);
      setCopying(true);
      toast.success('URL copiée !');
      setTimeout(() => setCopying(false), 2000);
    } catch {
      toast.error('Impossible de copier');
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Supprimer "${file.originalName}" ?`)) return;
    setDeleting(true);
    try {
      await mediaService.delete(file.id);
      onDeleted(file.id);
      toast.success('Fichier supprimé');
    } catch {
      toast.error('Erreur lors de la suppression');
      setDeleting(false);
    }
  };

  const toggleVisibility = async () => {
    try {
      const updated = await mediaService.update(file.id, {
        visibility: file.visibility === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC',
      });
      onUpdated(updated);
      toast.success('Visibilité mise à jour');
    } catch {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  return (
    <div style={styles.card}>
      <div
        style={{ ...styles.preview, ...(onPreview ? styles.previewClickable : {}) }}
        onClick={onPreview}
        title={onPreview ? 'Voir en grand' : undefined}
      >
        {isImage ? (
          <img
            src={file.url}
            alt={file.alt || file.originalName}
            style={styles.image}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="%23e5e7eb"/><text x="40" y="45" text-anchor="middle" fill="%23999" font-size="12">IMG</text></svg>';
            }}
          />
        ) : (
          <div style={styles.docPreview}>
            <span style={styles.docIcon}>{getDocIcon(file.extension)}</span>
            <span style={styles.docExt}>.{file.extension}</span>
          </div>
        )}
      </div>

      <div style={styles.info}>
        <p style={styles.name} title={file.originalName}>
          {file.originalName}
        </p>
        <div style={styles.meta}>
          <span style={{ ...styles.badge, ...(file.visibility === 'PUBLIC' ? styles.badgePublic : styles.badgePrivate) }}>
            {file.visibility === 'PUBLIC' ? '🌐 Public' : '🔒 Privé'}
          </span>
          <span style={styles.size}>{mediaService.formatSize(file.size)}</span>
        </div>

        {showDetails && (
          <div style={styles.details}>
            <p style={styles.detailRow}><strong>ID:</strong> {file.id}</p>
            <p style={styles.detailRow}><strong>Type:</strong> {file.mimeType}</p>
            <p style={styles.detailRow}><strong>Créé:</strong> {new Date(file.createdAt).toLocaleDateString('fr-FR')}</p>
            <p style={styles.detailUrl}><strong>URL:</strong> {file.url}</p>
          </div>
        )}
      </div>

      <div style={styles.actions}>
        <button onClick={copyUrl} style={styles.btn} title="Copier l'URL">
          {copying ? '✅' : '📋'}
        </button>
        <button onClick={() => setShowDetails(!showDetails)} style={styles.btn} title="Détails">
          ℹ️
        </button>
        <button onClick={toggleVisibility} style={styles.btn} title="Changer la visibilité">
          {file.visibility === 'PUBLIC' ? '🔒' : '🌐'}
        </button>
        <a href={file.url} target="_blank" rel="noopener noreferrer" style={styles.btn} title="Ouvrir">
          🔗
        </a>
        <button
          onClick={handleDelete}
          style={{ ...styles.btn, ...styles.btnDelete }}
          disabled={deleting}
          title="Supprimer"
        >
          {deleting ? '...' : '🗑️'}
        </button>
      </div>
    </div>
  );
}

function getDocIcon(ext: string): string {
  const icons: Record<string, string> = {
    pdf: '📄',
    doc: '📝',
    docx: '📝',
    xls: '📊',
    xlsx: '📊',
    txt: '📃',
    csv: '📊',
  };
  return icons[ext] || '📁';
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: '#fff',
    borderRadius: 12,
    border: '1px solid #e5e7eb',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    transition: 'box-shadow 0.2s',
    boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
  },
  preview: {
    height: 160,
    background: '#f9fafb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewClickable: { cursor: 'zoom-in' },
  image: { width: '100%', height: '100%', objectFit: 'cover' },
  docPreview: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
  docIcon: { fontSize: 48 },
  docExt: { fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase' },
  info: { padding: '12px 14px', flex: 1 },
  name: {
    margin: '0 0 6px',
    fontSize: 13,
    fontWeight: 600,
    color: '#111',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  meta: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  badge: { fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 600 },
  badgePublic: { background: '#d1fae5', color: '#065f46' },
  badgePrivate: { background: '#fef3c7', color: '#92400e' },
  size: { fontSize: 11, color: '#9ca3af' },
  details: { marginTop: 8, paddingTop: 8, borderTop: '1px solid #f3f4f6' },
  detailRow: { margin: '2px 0', fontSize: 11, color: '#6b7280' },
  detailUrl: { margin: '2px 0', fontSize: 10, color: '#6b7280', wordBreak: 'break-all' },
  actions: {
    display: 'flex',
    gap: 2,
    padding: '8px 10px',
    borderTop: '1px solid #f3f4f6',
    background: '#fafafa',
  },
  btn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: 6,
    fontSize: 16,
    textDecoration: 'none',
    transition: 'background 0.15s',
  },
  btnDelete: { marginLeft: 'auto' },
};
