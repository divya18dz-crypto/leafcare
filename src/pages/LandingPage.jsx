import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  History,
  Leaf,
  ShieldCheck,
  Sparkles,
  Sprout,
  UploadCloud,
} from 'lucide-react';

export default function LandingPage({ user, onNavigate }) {
  const primaryAction = () => onNavigate(user ? '/dashboard' : '/login');

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} />
              Simple AI Plant Health Assistant
            </span>
            <h1 className="hero-title">
              Spot plant diseases early and <span>learn how to cure them</span>.
            </h1>
            <p className="hero-subtitle">
              Upload a photo of any diseased leaf, click Analyse, and get a clear report with
              symptoms, likely cause, step-by-step cure instructions, and prevention tips.
            </p>

            <div className="hero-cta">
              <button type="button" className="btn btn-primary btn-lg" onClick={primaryAction}>
                {user ? 'Open Dashboard' : 'Analyze a Plant'}
                <ArrowRight size={18} />
              </button>
              {!user && (
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={() => onNavigate('/login')}
                >
                  Sign In
                </button>
              )}
            </div>

            <div className="hero-trust">
              <span className="hero-trust-item">
                <CheckCircle2 size={16} />
                Works on desktop &amp; mobile
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} />
                Organic &amp; store-bought cures
              </span>
              <span className="hero-trust-item">
                <CheckCircle2 size={16} />
                Printable report PDF
              </span>
            </div>
          </div>

          <div className="preview-card" aria-label="Sample analysis report preview">
            <div className="preview-header">
              <span style={{ fontWeight: 700, color: 'var(--green-900)' }}>Sample AI Report</span>
              <span className="badge badge-orange">Moderate Severity</span>
            </div>

            <div className="preview-leaf-banner">
              <div className="preview-leaf-icon">
                <Leaf size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', fontWeight: 600 }}>
                  Tomato Leaf · 91% Confidence
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, color: 'var(--green-900)' }}>
                  Early Blight Detected
                </div>
              </div>
            </div>

            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Concentric dark spots with yellow halos observed on lower leaves. Recommended care:
            </div>

            <div className="preview-steps">
              <div className="preview-step">
                <span className="preview-step-dot">1</span>
                <span>Remove heavily spotted lower leaves to stop fungal spread.</span>
              </div>
              <div className="preview-step">
                <span className="preview-step-dot">2</span>
                <span>Switch to base watering in the morning so foliage stays dry.</span>
              </div>
              <div className="preview-step">
                <span className="preview-step-dot">3</span>
                <span>Apply neem oil or copper fungicide every 7–10 days.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section section-tint">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">How It Works</span>
            <h2>From leaf photo to cure plan in 3 steps</h2>
            <p>Built to stay simple, fast, and easy to use for anyone caring for plants or crops.</p>
          </div>

          <div className="steps-grid">
            <div className="card">
              <div className="step-number">1</div>
              <h3>Upload a Plant Photo</h3>
              <p>
                Drag and drop a clear JPG, PNG, or WebP image of the affected leaf right inside your
                dashboard.
              </p>
            </div>

            <div className="card">
              <div className="step-number">2</div>
              <h3>Click Analyse</h3>
              <p>
                Our AI inspects the leaf color, spots, wilting, and texture to identify likely
                diseases and severity.
              </p>
            </div>

            <div className="card">
              <div className="step-number">3</div>
              <h3>Follow the Cure Report</h3>
              <p>
                Review clear step-by-step treatment steps, organic remedies, and tips to keep your
                plant healthy.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Features</span>
            <h2>Everything you need, nothing cluttered</h2>
          </div>

          <div className="features-grid">
            <div className="card feature-card">
              <div className="feature-icon">
                <UploadCloud size={22} />
              </div>
              <div>
                <h3>Quick Photo Upload</h3>
                <p>Automatic image optimization makes uploads fast even from phone cameras.</p>
              </div>
            </div>

            <div className="card feature-card">
              <div className="feature-icon">
                <ClipboardCheck size={22} />
              </div>
              <div>
                <h3>Clear Cure Checklist</h3>
                <p>Easy-to-read numbered action steps tell you exactly what to do first.</p>
              </div>
            </div>

            <div className="card feature-card">
              <div className="feature-icon">
                <Sprout size={22} />
              </div>
              <div>
                <h3>Organic &amp; Chemical Options</h3>
                <p>Compare gentle home remedies alongside store-bought fungicide guidance.</p>
              </div>
            </div>

            <div className="card feature-card">
              <div className="feature-icon">
                <History size={22} />
              </div>
              <div>
                <h3>Saved Scan History</h3>
                <p>Revisit your recent diagnoses anytime right inside your dashboard.</p>
              </div>
            </div>
          </div>

          <div className="cta-band" style={{ marginTop: 48 }}>
            <div>
              <h2>Ready to check your plant?</h2>
              <p>Sign in and upload your first leaf photo in under a minute.</p>
            </div>
            <button type="button" className="btn btn-white btn-lg" onClick={primaryAction}>
              {user ? 'Go to Dashboard' : 'Start Free Now'}
              <ShieldCheck size={18} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
