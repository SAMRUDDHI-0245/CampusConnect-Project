import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Users, 
  Mail, 
  BookOpen, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ArrowLeft, 
  AlertCircle, 
  ShieldAlert, 
  Sparkles,
  Layers
} from 'lucide-react';
import { fetchOpportunityApplicants, updateApplicationStatus } from '../services/applicationApi';
import { fetchOpportunities } from '../services/opportunityApi';
import { useAuth } from '../hooks/useAuth';
import { getApplicationStatusBadge, formatDate } from '../utils/opportunityUtils';

export default function OpportunityApplicantsPage() {
  const { id } = useParams();
  const [opportunity, setOpportunity] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unauthorized, setUnauthorized] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const { token } = useAuth();

  useEffect(() => {
    async function loadData() {
      if (!token) return;
      setLoading(true);
      setError(null);
      setUnauthorized(false);

      // 1. Fetch opportunity info for heading context
      const oppResult = await fetchOpportunities();
      if (oppResult.success && Array.isArray(oppResult.data)) {
        const found = oppResult.data.find((item) => String(item.id) === String(id));
        if (found) {
          setOpportunity(found);
        }
      }

      // 2. Fetch applicants from backend
      const result = await fetchOpportunityApplicants(id, token);

      if (result.status === 403) {
        setUnauthorized(true);
        setError(result.message || 'You are not allowed to view these applications.');
      } else if (result.success && Array.isArray(result.data)) {
        setApplicants(result.data);
      } else {
        setError(result.message || 'Unable to load applicants.');
      }

      setLoading(false);
    }

    loadData();
  }, [id, token]);

  const handleStatusUpdate = async (applicationId, newStatus) => {
    if (!token) return;

    setActionLoadingId(applicationId);
    setSuccessMessage(null);

    const result = await updateApplicationStatus(applicationId, newStatus, token);

    setActionLoadingId(null);

    if (result.success && result.data) {
      // Update applicant in local state
      setApplicants((prev) =>
        prev.map((app) => (app.id === applicationId ? { ...app, status: result.data.status } : app))
      );
      setSuccessMessage(`Application ${newStatus.toLowerCase()} successfully.`);
    } else {
      setError(result.message || 'Failed to update application status.');
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper container">
        <div className="auth-loading-state">
          <div className="auth-spinner"></div>
          <p className="loading-text">Loading applicants list...</p>
        </div>
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="page-wrapper container">
        <div className="placeholder-state card">
          <div className="placeholder-icon-circle alert-circle-error">
            <ShieldAlert size={32} />
          </div>
          <h2 className="placeholder-title">Access Restricted</h2>
          <p className="placeholder-desc">
            You are not the creator of this opportunity and cannot view its applicants.
          </p>
          <div className="placeholder-actions">
            <Link to={`/opportunities/${id}`} className="btn btn-secondary">
              View Opportunity
            </Link>
            <Link to="/opportunities" className="btn btn-primary">
              Back to Feed
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper container">
      {/* Back Link */}
      <div className="detail-back-bar">
        <Link to={`/opportunities/${id}`} className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Opportunity</span>
        </Link>
      </div>

      {/* Success Flash Notice */}
      {successMessage && (
        <div className="auth-alert auth-alert-success" role="status">
          <CheckCircle2 size={18} className="alert-icon" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Notice */}
      {error && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={18} className="alert-icon" />
          <span>{error}</span>
        </div>
      )}

      {/* Header */}
      <div className="page-header">
        <div>
          <div className="header-pill-badge">
            <Sparkles size={13} />
            <span>Opportunity Management</span>
          </div>
          <h1 className="page-title">
            Applicants for "{opportunity?.title || `Opportunity #${id}`}"
          </h1>
          <p className="page-subtitle">
            Review candidate qualifications and make team decisions.
          </p>
        </div>

        <div>
          <Link to={`/opportunities/${id}`} className="btn btn-secondary">
            <Layers size={18} />
            <span>View Opportunity Post</span>
          </Link>
        </div>
      </div>

      {/* Applicants List */}
      <div className="applicants-content-area">
        {applicants.length === 0 ? (
          <div className="placeholder-state card">
            <div className="placeholder-icon-circle">
              <Users size={32} />
            </div>
            <h3 className="placeholder-title">No applications yet</h3>
            <p className="placeholder-desc">
              When students apply to this opportunity, their profiles and contact details will appear here.
            </p>
            <div className="placeholder-actions">
              <Link to="/opportunities" className="btn btn-secondary">
                Back to Feed
              </Link>
            </div>
          </div>
        ) : (
          <div className="applicants-list-card card">
            <div className="feed-meta-bar">
              <span className="feed-count-text">
                Total Applicants: <strong>{applicants.length}</strong>
              </span>
            </div>

            <div className="applicants-grid-stack">
              {applicants.map((applicant) => {
                const statusBadge = getApplicationStatusBadge(applicant.status);
                const appliedDate = formatDate(applicant.created_at);
                const StatusIcon = statusBadge.icon;
                const isProcessing = actionLoadingId === applicant.id;

                return (
                  <div key={applicant.id} className="applicant-card-item">
                    {/* Applicant Profile Details */}
                    <div className="applicant-details-column">
                      <div className="applicant-top-row">
                        <h3 className="applicant-name">{applicant.applicant_name}</h3>
                        <span className={`badge ${statusBadge.className}`}>
                          <StatusIcon size={12} />
                          {statusBadge.label}
                        </span>
                      </div>

                      <div className="applicant-info-chips">
                        <div className="info-chip">
                          <Mail size={14} className="text-muted" />
                          <a href={`mailto:${applicant.applicant_email}`} className="applicant-email-link">
                            {applicant.applicant_email}
                          </a>
                        </div>

                        <div className="info-chip">
                          <BookOpen size={14} className="text-muted" />
                          <span>{applicant.applicant_branch || 'Branch not specified'}</span>
                        </div>

                        <div className="info-chip">
                          <Calendar size={14} className="text-muted" />
                          <span>{applicant.applicant_year ? `Year ${applicant.applicant_year}` : 'Year not specified'}</span>
                        </div>

                        <div className="info-chip">
                          <Clock size={14} className="text-muted" />
                          <span>Applied {appliedDate || 'recently'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Review Controls (Accept / Reject) */}
                    <div className="applicant-actions-column">
                      <div className="applicant-btn-group">
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            applicant.status === 'ACCEPTED'
                              ? 'btn-accepted-active'
                              : 'btn-secondary btn-accept-hover'
                          }`}
                          onClick={() => handleStatusUpdate(applicant.id, 'ACCEPTED')}
                          disabled={isProcessing || applicant.status === 'ACCEPTED'}
                        >
                          <CheckCircle2 size={16} />
                          <span>{applicant.status === 'ACCEPTED' ? 'Accepted' : 'Accept'}</span>
                        </button>

                        <button
                          type="button"
                          className={`btn btn-sm ${
                            applicant.status === 'REJECTED'
                              ? 'btn-rejected-active'
                              : 'btn-secondary btn-reject-hover'
                          }`}
                          onClick={() => handleStatusUpdate(applicant.id, 'REJECTED')}
                          disabled={isProcessing || applicant.status === 'REJECTED'}
                        >
                          <XCircle size={16} />
                          <span>{applicant.status === 'REJECTED' ? 'Rejected' : 'Reject'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
