import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  Leaf,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sprout,
  Stethoscope,
} from 'lucide-react';

function getStatusBadge(status) {
  if (status === 'Healthy') {
    return { className: 'badge badge-green', icon: <CheckCircle2 size={14} />, label: 'Healthy' };
  }
  if (status === 'Unclear') {
    return { className: 'badge badge-neutral', icon: <AlertTriangle size={14} />, label: 'Unclear Photo' };
  }
  return { className: 'badge badge-orange', icon: <AlertTriangle size={14} />, label: 'Disease Detected' };
}

function getSeverityBadge(severity) {
  if (severity === 'None') return 'badge badge-green';
  if (severity === 'Mild') return 'badge badge-amber';
  if (severity === 'Moderate') return 'badge badge-orange';
  return 'badge badge-red';
}

export default function ReportCard({ report, demoNotice, onReset }) {
  const statusInfo = getStatusBadge(report.healthStatus);
  const formattedDate = report.analyzedAt
    ? new Date(report.analyzedAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Just now';

  return (
    <div className="card report-card">
      {demoNotice && (
        <div className="alert alert-amber no-print" role="status">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Demo Preview Mode:</strong> {demoNotice}
          </div>
        </div>
      )}

      <div className="report-top">
        <div className="report-title-group">
          <div className="report-badges">
            <span className={statusInfo.className}>
              {statusInfo.icon}
              {statusInfo.label}
            </span>
            <span className={report.mode === 'live' ? 'badge badge-green' : 'badge badge-amber'}>
              <Sparkles size={13} />
              {report.mode === 'live' ? 'Live AI Report' : 'Demo Preview'}
            </span>
          </div>
          <h2>{report.diseaseName}</h2>
          <div className="report-plant-sub">
            Plant: <strong>{report.plantName}</strong> · Analyzed {formattedDate}
          </div>
        </div>
      </div>

      <div className="report-meta-strip">
        <div className="meta-box">
          <div className="meta-label">Confidence</div>
          <div className="meta-value">{report.confidence}%</div>
          <div className="confidence-track" aria-hidden="true">
            <div className="confidence-fill" style={{ width: `${report.confidence}%` }} />
          </div>
        </div>

        <div className="meta-box">
          <div className="meta-label">Severity</div>
          <div style={{ marginTop: 4 }}>
            <span className={getSeverityBadge(report.severity)}>{report.severity}</span>
          </div>
        </div>

        <div className="meta-box">
          <div className="meta-label">Health Status</div>
          <div className="meta-value">{report.healthStatus}</div>
        </div>
      </div>

      <div className="report-section">
        <h3>
          <Stethoscope size={17} />
          AI Summary
        </h3>
        <p>{report.summary}</p>
      </div>

      <div className="report-section">
        <h3>
          <Leaf size={17} />
          Observed Symptoms
        </h3>
        <ul className="bullet-list">
          {report.symptoms.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="report-section">
        <h3>
          <AlertTriangle size={17} />
          Likely Cause
        </h3>
        <p>{report.cause}</p>
      </div>

      <div className="report-section">
        <h3>
          <ClipboardCheck size={17} />
          How to Cure It (Step-by-Step)
        </h3>
        <ol className="cure-list">
          {report.cureSteps.map((step, idx) => (
            <li key={idx} className="cure-item">
              <span className="cure-num">{idx + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="remedy-grid">
        <div className="remedy-box">
          <h4>
            <Sprout size={16} />
            Organic &amp; Home Remedies
          </h4>
          <ul>
            {report.organicRemedies.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="remedy-box">
          <h4>
            <FlaskConical size={16} />
            Store-Bought Options
          </h4>
          <ul>
            {report.chemicalOptions.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="report-section">
        <h3>
          <ShieldCheck size={17} />
          Prevention Tips
        </h3>
        <ul className="bullet-list">
          {report.preventionTips.map((tip, idx) => (
            <li key={idx}>{tip}</li>
          ))}
        </ul>
      </div>

      <div className="report-actions no-print">
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          <Printer size={16} />
          Print / Save PDF
        </button>
        <button type="button" className="btn btn-primary" onClick={onReset}>
          <RotateCcw size={16} />
          Analyze Another Plant
        </button>
      </div>
    </div>
  );
}
