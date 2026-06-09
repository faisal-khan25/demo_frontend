import { useState } from 'react';
import { useFetch } from '../../hooks/useHooks';
import api from '../../services/api';
import './Applicants.css';

export default function Applicants() {
  const { data: jobs, loading } = useFetch('/api/manager/jobs');

  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants,  setApplicants]  = useState([]);
  const [loadingApps, setLoadingApps] = useState(false);

  const loadApplicants = async (job) => {
    setSelectedJob(job);
    setLoadingApps(true);
    try {
      const res = await api.get(`/api/manager/jobs/${job.id}/applicants`);
      const normalised = (res.data || []).map(app => ({
        ...app,
        resumeUrl: app.resumeUrl
          || app.resume_url
          || app.profileResumeUrl
          || app.profile?.resumeUrl
          || app.jobSeeker?.resumeUrl
          || app.applicant?.resumeUrl
          || '',
      }));
      setApplicants(normalised);
    } catch {
      setApplicants([]);
    } finally {
      setLoadingApps(false);
    }
  };

  const updateStatus = async (appId, status) => {
    try {
      await api.put(`/api/manager/applications/${appId}/status`, { status });
      setApplicants(prev =>
        prev.map(a => a.id === appId ? { ...a, status } : a)
      );
    } catch {
      // silent
    }
  };

  const getStatusColor = (status) => {
    const map = { SHORTLISTED: '#16a34a', REJECTED: '#dc2626', HIRED: '#7c3aed', APPLIED: '#2563eb' };
    return map[status] || '#6b7280';
  };

  if (loading) {
    return <div className="apps-loading">⏳ Loading jobs…</div>;
  }

  return (
    <div className="apps-layout">

      {/* JOB SELECTOR SIDEBAR */}
      <div className="apps-sidebar">
        <div className="apps-sidebar-head">
          <span className="apps-sidebar-icon">💼</span>
          <span>Your Job Postings</span>
        </div>

        {!jobs?.length && (
          <div className="apps-sidebar-empty">No jobs posted yet</div>
        )}

        {jobs?.map(job => (
          <div
            key={job.id}
            className={`apps-job-card ${selectedJob?.id === job.id ? 'apps-job-active' : ''}`}
            onClick={() => loadApplicants(job)}
          >
            <div className="apps-job-title">{job.title}</div>
            <div className="apps-job-loc">📍 {job.location}</div>
          </div>
        ))}
      </div>

      {/* MAIN AREA */}
      <div className="apps-main">

        {!selectedJob && (
          <div className="apps-empty-state">
            <div className="apps-empty-icon">👈</div>
            <h2>Select a Job</h2>
            <p>Choose a job posting from the sidebar to view and manage applicants.</p>
          </div>
        )}

        {selectedJob && (
          <>
            <div className="apps-page-header">
              <div>
                <h1>{selectedJob.title}</h1>
                <p>{applicants.length} applicant{applicants.length !== 1 ? 's' : ''} · {selectedJob.location}</p>
              </div>
            </div>

            {loadingApps && (
              <div className="apps-loading-inline">
                <div className="apps-spinner" /> Loading applicants…
              </div>
            )}

            {!loadingApps && !applicants.length && (
              <div className="apps-no-apps">
                <div className="apps-empty-icon">📭</div>
                <p>No applicants yet for this position.</p>
              </div>
            )}

            {!loadingApps && applicants.map(app => (
              <div key={app.id} className="apps-card">

                {/* Card header */}
                <div className="apps-card-header">
                  <div className="apps-candidate-info">
                    <div className="apps-avatar">{app.applicantName?.[0]?.toUpperCase()}</div>
                    <div>
                      <div className="apps-name">{app.applicantName}</div>
                      <div className="apps-email">{app.applicantEmail}</div>
                    </div>
                  </div>

                  <div className="apps-card-meta">
                    <div className="apps-status-badge" style={{ background: getStatusColor(app.status) + '18', color: getStatusColor(app.status), border: `1px solid ${getStatusColor(app.status)}40` }}>
                      {app.status}
                    </div>
                  </div>
                </div>

                {/* Resume URL */}
                <div className="apps-resume-row">
                  {app.resumeUrl ? (
                    <>
                      <span className="apps-resume-label">📎 Resume:</span>
                      <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer" className="apps-resume-link">
                        View Resume ↗
                      </a>
                      <a href={app.resumeUrl} download className="apps-resume-download" target="_blank" rel="noopener noreferrer">
                        ⬇️ Download
                      </a>
                    </>
                  ) : (
                    <span className="apps-no-resume">⚠️ No resume URL — applicant hasn't added a resume link to their profile</span>
                  )}
                </div>

                {/* Cover letter */}
                {app.coverLetter && (
                  <div className="apps-cover">"{app.coverLetter}"</div>
                )}

                {/* Actions */}
                <div className="apps-actions">
                  <button
                    className="apps-shortlist-btn"
                    onClick={() => updateStatus(app.id, 'SHORTLISTED')}
                    disabled={app.status === 'SHORTLISTED'}
                  >
                    ✅ Shortlist
                  </button>

                  <button
                    className="apps-reject-btn"
                    onClick={() => updateStatus(app.id, 'REJECTED')}
                    disabled={app.status === 'REJECTED'}
                  >
                    ✕ Reject
                  </button>

                  <button
                    className="apps-hire-btn"
                    onClick={() => updateStatus(app.id, 'HIRED')}
                    disabled={app.status === 'HIRED'}
                  >
                    🏆 Hire
                  </button>
                </div>

              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}