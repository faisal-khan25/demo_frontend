import { useState, useEffect } from 'react';
import api from '../../services/api';
import './AtsChecker.css';

function ScoreRing({ score }) {
  const r      = 38;
  const circ   = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const cls    = score >= 80 ? 'excellent' : score >= 60 ? 'good' : score >= 40 ? 'fair' : 'poor';
  const color  = { excellent: '#16a34a', good: '#4f46e5', fair: '#d97706', poor: '#dc2626' }[cls];
  const verdict = score >= 80 ? '🎉 Excellent Match' : score >= 60 ? '👍 Good Match' : score >= 40 ? '⚠️ Average Match' : '❌ Poor Match';
  const status  = score >= 70 ? 'SHORTLISTED' : 'NEEDS REVIEW';
  const statusColor = score >= 70 ? '#16a34a' : '#d97706';

  return (
    <div className="ac-ring-wrap">
      <div className="ac-ring">
        <svg width="96" height="96" viewBox="0 0 96 96">
          <circle cx="48" cy="48" r={r} fill="none" stroke="#e2e6f0" strokeWidth="8" />
          <circle cx="48" cy="48" r={r} fill="none"
            stroke={color} strokeWidth="8"
            strokeDasharray={circ} strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transform: 'rotate(-90deg)', transformOrigin: '48px 48px', transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="ac-ring-label">
          <span className="ac-ring-num" style={{ color }}>{score}</span>
          <span className="ac-ring-denom">/100</span>
        </div>
      </div>
      <div>
        <div className="ac-verdict" style={{ color }}>{verdict}</div>
        <div className="ac-status-pill" style={{ background: statusColor + '18', color: statusColor, border: `1px solid ${statusColor}40` }}>
          {status}
        </div>
      </div>
    </div>
  );
}

export default function AtsChecker() {
  const [candidates,  setCandidates]  = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError,   setListError]   = useState('');

  const [selected,    setSelected]    = useState(null);  // ResumeDto
  const [loading,     setLoading]     = useState(false);
  const [result,      setResult]      = useState(null);
  const [error,       setError]       = useState('');

  // Load all candidate resumes on mount
  useEffect(() => {
    api.get('/api/manager/resumes')
      .then(res => setCandidates(res.data || []))
      .catch(() => setListError('Failed to load candidate resumes.'))
      .finally(() => setLoadingList(false));
  }, []);

  const runAts = async (candidate) => {
    setSelected(candidate);
    setResult(null);
    setError('');
    setLoading(true);

    try {
      const res = await api.get(`/api/manager/resume/${candidate.resumeId}/ats-score`);
      setResult(res.data);
    } catch {
      setError('ATS analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelected(null);
    setResult(null);
    setError('');
  };

  return (
    <div className="ac-page">
      <div className="ac-inner">

        <div className="ac-header">
          <div className="ac-header-icon">🤖</div>
          <div>
            <h1>ATS Resume Checker</h1>
            <p>Select a candidate to instantly score their uploaded resume using ATS keyword analysis.</p>
          </div>
        </div>

        <div className="ac-rules-strip">
          {[
            { range: '80–100', label: 'Excellent Match', color: '#16a34a' },
            { range: '60–79',  label: 'Good Match',      color: '#4f46e5' },
            { range: '40–59',  label: 'Average Match',   color: '#d97706' },
            { range: '< 40',   label: 'Poor Match',      color: '#dc2626' },
          ].map(r => (
            <div key={r.range} className="ac-rule-item">
              <span className="ac-rule-badge" style={{ background: r.color + '18', color: r.color, border: `1px solid ${r.color}40` }}>{r.range}</span>
              <span className="ac-rule-label">{r.label}</span>
            </div>
          ))}
          <div className="ac-rule-item">
            <span className="ac-rule-badge" style={{ background: '#dcfce7', color: '#16a34a', border: '1px solid #bbf7d0' }}>≥ 70</span>
            <span className="ac-rule-label">→ Auto Shortlisted</span>
          </div>
        </div>

        {/* Candidate List */}
        {!selected && (
          <div className="ac-input-card">
            <div className="ac-input-label">
              <span className="ac-input-icon">👥</span>
              <div>
                <h3>Candidate Resumes</h3>
                <p>Click "Run ATS" to score a candidate's uploaded resume</p>
              </div>
            </div>

            {loadingList && (
              <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                <div className="ac-btn-spinner" style={{ display: 'inline-block', marginRight: 8 }} />
                Loading candidates…
              </div>
            )}

            {listError && <div className="ac-error">{listError}</div>}

            {!loadingList && candidates.length === 0 && !listError && (
              <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                No resumes uploaded yet. Ask candidates to upload their resumes from their profile.
              </div>
            )}

            {candidates.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                {candidates.map(c => (
                  <div key={c.resumeId} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 16px', background: '#f8fafc', borderRadius: 10,
                    border: '1px solid #e2e8f0', flexWrap: 'wrap', gap: 8
                  }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#0f1117', fontSize: 14 }}>
                        {c.candidateName}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{c.candidateEmail}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                        📄 {c.fileName}
                        {!c.hasText && <span style={{ color: '#f59e0b', marginLeft: 6 }}>⚠ No text extracted</span>}
                      </div>
                    </div>
                    <button
                      className="ac-run-btn"
                      style={{ padding: '8px 16px', fontSize: 13 }}
                      onClick={() => runAts(c)}
                      disabled={!c.hasText}
                      title={!c.hasText ? 'Resume text could not be extracted' : ''}
                    >
                      🤖 Run ATS
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Back button when viewing result */}
        {selected && (
          <div className="ac-action-bar">
            <button className="ac-reset-btn" onClick={reset}>↩ Back to Candidates</button>
            {selected && (
              <div style={{ fontSize: 14, color: '#64748b' }}>
                Checking: <strong>{selected.candidateName}</strong> — {selected.fileName}
              </div>
            )}
          </div>
        )}

        {error && <div className="ac-error">{error}</div>}

        {loading && (
          <div className="ac-loading-card">
            <div className="ac-loading-spinner" />
            <h3>Analyzing resume…</h3>
            <p>Running keyword-based ATS scoring on {selected?.candidateName}'s resume</p>
          </div>
        )}

        {result && !loading && (
          <div className="ac-result">
            <div className="ac-result-top">
              <div>
                <h2>ATS Analysis Report</h2>
                <p>{selected?.candidateName} — {selected?.fileName}</p>
              </div>
              <ScoreRing score={result.atsScore} />
            </div>

            <div className="ac-result-body">

              {result.matchedKeywords?.length > 0 && (
                <div className="ac-keywords-row">
                  <div className="ac-section">
                    <h4>✅ Matched Keywords ({result.matchedKeywords.length})</h4>
                    <div className="ac-chips">
                      {result.matchedKeywords.map((kw, i) => (
                        <span key={i} className="ac-chip ac-chip-match">{kw}</span>
                      ))}
                    </div>
                  </div>

                  {result.missingKeywords?.length > 0 && (
                    <div className="ac-section">
                      <h4>❌ Missing Keywords ({result.missingKeywords.length})</h4>
                      <div className="ac-chips">
                        {result.missingKeywords.map((kw, i) => (
                          <span key={i} className="ac-chip ac-chip-miss">{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {result.suggestions?.length > 0 && (
                <div className="ac-section">
                  <h4>💡 Recommendations for Candidate</h4>
                  <div className="ac-suggestions">
                    {result.suggestions.map((s, i) => (
                      <div key={i} className="ac-suggestion">
                        <span className="ac-suggestion-arrow">→</span>
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
