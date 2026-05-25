import { useState, useEffect } from 'react';
import { MediaFile, FileType, Visibility } from '../types/media';
import { mediaService } from '../services/media.service';
import { MediaCard } from './MediaCard';
import { ImageModal } from './ImageModal';
import toast from 'react-hot-toast';

interface Props {
  refreshTrigger: number;
}

export function MediaGrid({ refreshTrigger }: Props) {
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<FileType | ''>('');
  const [filterVisibility, setFilterVisibility] = useState<Visibility | ''>('');
  const [search, setSearch] = useState('');
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  useEffect(() => {
    loadFiles();
  }, [refreshTrigger, filterType, filterVisibility]);

  const loadFiles = async () => {
    setLoading(true);
    try {
      const data = await mediaService.getAll(
        filterType || undefined,
        filterVisibility || undefined,
      );
      setFiles(data);
    } catch {
      toast.error('Erreur lors du chargement des fichiers');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleted = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleUpdated = (updated: MediaFile) => {
    setFiles((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
  };

  const filtered = files.filter((f) =>
    f.originalName.toLowerCase().includes(search.toLowerCase()),
  );

  const images = filtered.filter((f) => f.type === 'IMAGE');

  return (
    <div>
      {previewIndex !== null && images[previewIndex] && (
        <ImageModal
          file={images[previewIndex]}
          onClose={() => setPreviewIndex(null)}
          hasPrev={previewIndex > 0}
          hasNext={previewIndex < images.length - 1}
          onPrev={() => setPreviewIndex((i) => (i ?? 1) - 1)}
          onNext={() => setPreviewIndex((i) => (i ?? 0) + 1)}
        />
      )}

      <div style={styles.toolbar}>
        <input
          type="text"
          placeholder="Rechercher par nom..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.search}
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as FileType | '')}
          style={styles.filter}
        >
          <option value="">Tous les types</option>
          <option value="IMAGE">Images</option>
          <option value="DOCUMENT">Documents</option>
        </select>
        <select
          value={filterVisibility}
          onChange={(e) => setFilterVisibility(e.target.value as Visibility | '')}
          style={styles.filter}
        >
          <option value="">Toute visibilité</option>
          <option value="PUBLIC">Publics</option>
          <option value="PRIVATE">Privés</option>
        </select>
        <span style={styles.count}>{filtered.length} fichier{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {loading ? (
        <div style={styles.loading}>
          <div style={styles.spinner} />
          <p>Chargement...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <span style={styles.emptyIcon}>📂</span>
          <p>Aucun fichier trouvé</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {filtered.map((file) => (
            <MediaCard
              key={file.id}
              file={file}
              onDeleted={handleDeleted}
              onUpdated={handleUpdated}
              onPreview={file.type === 'IMAGE' ? () => setPreviewIndex(images.indexOf(file)) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  toolbar: {
    display: 'flex',
    gap: 10,
    marginBottom: 20,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  search: {
    flex: 1,
    minWidth: 200,
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #ddd',
    fontSize: 14,
  },
  filter: {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #ddd',
    fontSize: 14,
    background: '#fff',
  },
  count: { fontSize: 13, color: '#6b7280', marginLeft: 'auto' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: 16,
  },
  loading: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 60, gap: 12, color: '#6b7280' },
  spinner: {
    width: 36,
    height: 36,
    border: '3px solid #e5e7eb',
    borderTop: '3px solid #4f46e5',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 60, gap: 8, color: '#9ca3af' },
  emptyIcon: { fontSize: 48 },
};
