import { useEffect } from 'react';
import { MediaFile } from '../types/media';
import { mediaService } from '../services/media.service';

interface Props {
  file: MediaFile;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function ImageModal({ file, onClose, onPrev, onNext, hasPrev, hasNext }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext && hasNext) onNext();
    }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose, onPrev, onNext, hasPrev, hasNext]);

  return (
    <div style={styles.overlay} onClick={onClose}>
      {/* Boutons navigation */}
      {hasPrev && (
        <button
          style={{ ...styles.navBtn, left: 16 }}
          onClick={(e) => { e.stopPropagation(); onPrev?.(); }}
        >
          ‹
        </button>
      )}
      {hasNext && (
        <button
          style={{ ...styles.navBtn, right: 16 }}
          onClick={(e) => { e.stopPropagation(); onNext?.(); }}
        >
          ›
        </button>
      )}

      {/* Image */}
      <div style={styles.frame} onClick={(e) => e.stopPropagation()}>
        <img src={file.url} alt={file.alt || file.originalName} style={styles.img} />
        <div style={styles.footer}>
          <div style={styles.footerLeft}>
            <span style={styles.filename}>{file.originalName}</span>
            <span style={styles.filesize}>{mediaService.formatSize(file.size)}</span>
          </div>
          <div style={styles.footerRight}>
            <a href={file.url} target="_blank" rel="noopener noreferrer" style={styles.footerBtn}>
              🔗 Ouvrir
            </a>
            <button onClick={onClose} style={styles.footerBtn}>✕ Fermer</button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 24,
  },
  frame: {
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '90vw',
    maxHeight: '90vh',
    borderRadius: 12,
    overflow: 'hidden',
    background: '#111',
    boxShadow: '0 25px 80px rgba(0,0,0,0.6)',
  },
  img: {
    maxWidth: '90vw',
    maxHeight: 'calc(90vh - 56px)',
    objectFit: 'contain',
    display: 'block',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 16px',
    background: '#1a1a1a',
    gap: 12,
    flexWrap: 'wrap',
  },
  footerLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  filename: { fontSize: 13, color: '#e5e7eb', fontWeight: 500 },
  filesize: { fontSize: 12, color: '#6b7280' },
  footerRight: { display: 'flex', gap: 8 },
  footerBtn: {
    padding: '5px 12px',
    borderRadius: 6,
    border: '1px solid #374151',
    background: 'transparent',
    color: '#d1d5db',
    fontSize: 12,
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  },
  navBtn: {
    position: 'fixed',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'rgba(255,255,255,0.12)',
    border: 'none',
    color: '#fff',
    fontSize: 40,
    lineHeight: 1,
    width: 48,
    height: 64,
    borderRadius: 8,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1001,
  },
};
