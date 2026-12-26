import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Leaf,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import ReportCard from '../components/ReportCard.jsx';
import { preparePlantImage } from '../lib/image.js';
import { clearHistory, loadHistory, saveScanToHistory } from '../lib/history.js';

export default function DashboardPage({ user }) {
  const fileInputRef = useRef(null);

  const [apiStatus, setApiStatus] = useState(null); // { mode: 'live' | 'demo', model }
  const [selectedImage, setSelectedImage] = useState(null);
  const [plantNote, setPlantNote] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [activeReport, setActiveReport] = useState(null);
  const [demoNotice, setDemoNotice] = useState('');

  const [history, setHistory] = useState(() => loadHistory(user?.id));
  const [activeHistoryId, setActiveHistoryId] = useState(null);

  useEffect(() => {
    setHistory(loadHistory(user?.id));
  }, [user?.id]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/analyze')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok) {
          setApiStatus({ mode: data.mode, model: data.model });
        }
      })
      .catch(() => {
        // Ignore status badge check errors silently
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    try {
      const prepared = await preparePlantImage(file);
      setSelectedImage(prepared);
      setActiveReport(null);
      setDemoNotice('');
      setActiveHistoryId(null);
    } catch (err) {
      setError(err.message || 'Could not load that image.');
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFile(file);
    }
  };

  const clearSelectedImage = () => {
    setSelectedImage(null);
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleReset = () => {
    clearSelectedImage();
    setPlantNote('');
    setActiveReport(null);
    setDemoNotice('');
    setActiveHistoryId(null);
  };

  const handleAnalyze = async () => {
    if (!selectedImage || isAnalyzing) return;
    setIsAnalyzing(true);
    setError('');
    setDemoNotice('');

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl: selectedImage.uploadDataUrl,
          fileName: selectedImage.originalName,
          plantNote: plantNote.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Analysis failed. Please try again.');
      }

      const report = data.report;
      setActiveReport(report);
      setDemoNotice(data.demoNotice || '');

      const entry = {
        id: `scan_${Date.now()}`,
        thumbnail: selectedImage.thumbnailDataUrl,
        report,
        demoNotice: data.demoNotice || '',
      };
      const updated = saveScanToHistory(user?.id, entry);
      setHistory(updated);
      setActiveHistoryId(entry.id);
    } catch (err) {
      setError(err.message || 'Something went wrong while analyzing your photo.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectHistory = (entry) => {
    setActiveReport(entry.report);
    setDemoNotice(entry.demoNotice || '');
    setActiveHistoryId(entry.id);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    clearHistory(user?.id);
    setHistory([]);
    setActiveHistoryId(null);
  };

  return (
    <main className="dashboard-main">
      <div className="container">
        <div className="dash-header no-print">
          <div>
            <h1>Hello, {user?.name || 'Gardener'}</h1>
            <p>Upload a photo of a plant or diseased leaf and click Analyse to get a cure report.</p>
          </div>

          {apiStatus && (
            <span
              className={`badge ${apiStatus.mode === 'live' ? 'badge-green' : 'badge-amber'}`}
              title={
                apiStatus.mode === 'live'
                  ? `Connected to ${apiStatus.model}`
                  : 'Set GEMINI_API_KEY in .env or Vercel to enable live AI vision'
              }
            >
              {apiStatus.mode === 'live' ? (
                <>
                  <CheckCircle2 size={14} />
                  Live AI Ready
                </>
              ) : (
                <>
                  <AlertCircle size={14} />
                  Demo Preview Mode
                </>
              )}
            </span>
          )}
        </div>

        <div className="dash-grid">
          {/* Left Column: Upload */}
          <section className="card upload-column" aria-label="Upload plant photo">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem', color: 'var(--green-900)' }}>
              Upload Plant Photo
            </h2>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            {!selectedImage ? (
              <div
                className={`upload-zone ${isDragging ? 'dragover' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={onDrop}
              >
                <div className="upload-icon-circle">
                  <UploadCloud size={26} />
                </div>
                <h3>Click to upload or drag &amp; drop</h3>
                <p>JPG, PNG, or WebP · Clear photo of the leaf</p>
                <div style={{ marginTop: 14 }}>
                  <span className="btn btn-secondary btn-sm">
                    <Camera size={14} />
                    Choose Photo
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <div className="image-preview-wrap">
                  <img src={selectedImage.uploadDataUrl} alt="Selected plant preview" />
                  <button
                    type="button"
                    className="preview-remove"
                    onClick={clearSelectedImage}
                    aria-label="Remove selected image"
                  >
                    <X size={14} />
                    Change
                  </button>
                </div>
                <div className="file-meta">
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '72%',
                    }}
                  >
                    {selectedImage.originalName}
                  </span>
                  <span>
                    {selectedImage.width}×{selectedImage.height}
                  </span>
                </div>
              </div>
            )}

            <div className="field" style={{ marginTop: 16 }}>
              <label htmlFor="plant-note">
                Plant name or note <span style={{ color: 'var(--text-subtle)', fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                id="plant-note"
                type="text"
                className="input"
                placeholder="e.g. Tomato leaf, Rose bush, Mango tree"
                value={plantNote}
                onChange={(e) => setPlantNote(e.target.value)}
                maxLength={100}
              />
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary btn-full btn-lg"
              onClick={handleAnalyze}
              disabled={!selectedImage || isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <span className="spinner-sm" aria-hidden="true" />
                  Analysing Plant...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Analyse Plant
                </>
              )}
            </button>

            <div className="tips-list">
              <strong>Tips for better accuracy</strong>
              <ul>
                <li>Take the photo in bright natural daylight.</li>
                <li>Focus closely on the spotted or damaged leaf.</li>
                <li>Include one leaf against a plain background.</li>
              </ul>
            </div>
          </section>

          {/* Right Column: Report */}
          <section aria-label="Plant analysis report">
            {isAnalyzing ? (
              <div className="card report-placeholder">
                <div className="spinner" aria-hidden="true" />
                <h2 style={{ margin: '0 0 6px', fontSize: '1.2rem', color: 'var(--green-900)' }}>
                  Analysing your plant photo...
                </h2>
                <p style={{ margin: 0, maxWidth: 360, fontSize: '0.93rem' }}>
                  Checking leaf color, spots, texture, and preparing a clear treatment plan.
                </p>
              </div>
            ) : activeReport ? (
              <ReportCard report={activeReport} demoNotice={demoNotice} onReset={handleReset} />
            ) : (
              <div className="card report-placeholder">
                <div className="report-placeholder-icon">
                  <Leaf size={32} />
                </div>
                <h2 style={{ margin: '0 0 8px', fontSize: '1.25rem', color: 'var(--green-900)' }}>
                  Your analysis report will appear here
                </h2>
                <p style={{ margin: 0, maxWidth: 380, fontSize: '0.94rem' }}>
                  Upload a plant photo on the left and click <strong>Analyse Plant</strong> to see
                  the disease diagnosis, severity, symptoms, and step-by-step cure instructions.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Recent Scans */}
        {history.length > 0 && (
          <section className="history-section no-print" aria-label="Recent scan history">
            <div className="history-header">
              <h2>Recent Scans ({history.length})</h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleClearHistory}>
                <Trash2 size={14} />
                Clear history
              </button>
            </div>

            <div className="history-grid">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`history-item ${activeHistoryId === item.id ? 'active' : ''}`}
                  onClick={() => handleSelectHistory(item)}
                >
                  <img
                    src={item.thumbnail}
                    alt={item.report?.plantName || 'Scanned plant'}
                    className="history-thumb"
                  />
                  <div className="history-body">
                    <div className="history-title">{item.report?.diseaseName}</div>
                    <div className="history-meta">
                      <span>{item.report?.plantName}</span>
                      <span>{item.report?.healthStatus}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
