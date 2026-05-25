import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { mediaService } from '../services/media.service';
import type { MediaFile, Visibility } from '../types/media';
import toast from 'react-hot-toast';

interface Props {
  onUploaded: (file: MediaFile) => void;
}

export function UploadZone({ onUploaded }: Props) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visibility, setVisibility] = useState<Visibility>('PUBLIC');
  const [alt, setAlt] = useState('');

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!acceptedFiles.length) return;
      setUploading(true);
      setProgress(0);

      try {
        const results = await mediaService.uploadBatch(
          acceptedFiles,
          { visibility, alt },
          setProgress,
        );
        results.forEach((result) => onUploaded(result));
        const n = results.length;
        toast.success(`${n} fichier${n > 1 ? 's' : ''} uploadé${n > 1 ? 's' : ''}`);
        setAlt('');
      } catch (err: unknown) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(msg ?? "Erreur lors de l'upload");
      } finally {
        setUploading(false);
        setProgress(0);
      }
    },
    [visibility, alt, onUploaded],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject, acceptedFiles } = useDropzone({
    onDrop,
    multiple: true,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp', '.svg', '.bmp'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/plain': ['.txt'],
      'text/csv': ['.csv'],
    },
    maxSize: 50 * 1024 * 1024,
    disabled: uploading,
  });

  const fileCount = acceptedFiles.length;

  return (
    <div style={styles.container}>
      <div style={styles.options}>
        <div style={styles.optionGroup}>
          <label style={styles.label}>Visibilité</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as Visibility)}
            style={styles.select}
          >
            <option value="PUBLIC">Publique</option>
            <option value="PRIVATE">Privée</option>
          </select>
        </div>
        <div style={styles.optionGroup}>
          <label style={styles.label}>Texte alternatif (images)</label>
          <input
            type="text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Description de l'image"
            style={styles.input}
          />
        </div>
      </div>

      <div
        {...getRootProps()}
        style={{
          ...styles.dropzone,
          ...(isDragActive && !isDragReject ? styles.dropzoneActive : {}),
          ...(isDragReject ? styles.dropzoneReject : {}),
          ...(uploading ? styles.dropzoneDisabled : {}),
        }}
      >
        <input {...getInputProps()} />

        {uploading ? (
          <div style={styles.uploadingState}>
            <div style={styles.progressTrack}>
              <div style={{ ...styles.progressBar, width: `${progress}%` }} />
            </div>
            <p style={styles.progressLabel}>{progress}%</p>
          </div>
        ) : isDragActive && !isDragReject ? (
          <p>Déposez vos fichiers ici…</p>
        ) : isDragReject ? (
          <p>Type de fichier non accepté</p>
        ) : fileCount > 0 ? (
          <div style={styles.idleState}>
            <span style={styles.icon}>📂</span>
            <p>
              <strong>{fileCount}</strong> fichier{fileCount > 1 ? 's' : ''} sélectionné
              {fileCount > 1 ? 's' : ''}
            </p>
            <p style={styles.hint}>Déposez d'autres fichiers ou cliquez pour changer la sélection</p>
          </div>
        ) : (
          <div style={styles.idleState}>
            <span style={styles.icon}>📁</span>
            <p>Glissez-déposez vos fichiers ici</p>
            <p style={styles.hint}>ou cliquez pour sélectionner (plusieurs fichiers acceptés)</p>
            <p style={styles.hint}>Images, PDF, Word, Excel, CSV — max 50 MB par fichier</p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { marginBottom: 24 },
  options: { display: 'flex', gap: 16, marginBottom: 12, flexWrap: 'wrap' },
  optionGroup: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 180 },
  label: { fontSize: 13, fontWeight: 600, color: '#555' },
  select: { padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 14 },
  input: { padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 14 },
  dropzone: {
    border: '2px dashed #ccc',
    borderRadius: 12,
    padding: '40px 24px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
    background: '#fafafa',
    color: '#666',
  },
  dropzoneActive: { border: '2px dashed #4f46e5', background: '#eef2ff', color: '#4f46e5' },
  dropzoneReject: { border: '2px dashed #ef4444', background: '#fef2f2', color: '#ef4444' },
  dropzoneDisabled: { opacity: 0.6, cursor: 'not-allowed' },
  idleState: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 },
  icon: { fontSize: 40, marginBottom: 8 },
  hint: { fontSize: 12, color: '#999', margin: 2 },
  uploadingState: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 },
  progressTrack: {
    width: '100%',
    maxWidth: 320,
    height: 8,
    background: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, #4f46e5, #7c3aed)',
    borderRadius: 4,
    transition: 'width 0.2s ease',
  },
  progressLabel: { fontSize: 13, color: '#6b7280', fontWeight: 600 },
};
