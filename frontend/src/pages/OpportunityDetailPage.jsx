import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  ArrowLeft, 
  Edit3, 
  Trash2, 
  User, 
  AlertCircle, 
  Send, 
  LogIn,
  Users,
  CheckCircle2
} from 'lucide-react';
import { fetchOpportunities, deleteOpportunity } from '../services/opportunityApi';
import { applyToOpportunity, fetchMyApplications } from '../services/applicationApi';
import { useAuth } from '../hooks/useAuth';
import { getTypeBadge, formatDate, isDeadlinePassed } from '../utils/opportunityUtils';
import ConfirmModal from '../components/common/ConfirmModal';

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Application State
  const [isApplying, setIsApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [applySuccess, setApplySuccess] = useState(null);
  const [applyError, setApplyError] = useState(null);

  // Deletion Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { user, isAuthenticated, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function loadOpportunity() {
      setLoading(true);
      setError(null);

      // 1. Fetch opportunity
      const result = await fetchOpportunities();
      if (result.success && Array.isArray(result.data)) {
        const found = result.data.find((item) => String(item.id) === String(id));
        if (found) {
          setOpportunity(found);
        } else {
          setError('Opportunity not found. It may have been removed or does not exist.');
        }
      } else {
        setError(result.message || 'Unable to load opportunity details.');
      }

      // 2. Check if logged-in student has already applied
      if (token) {
        const myApps = await fetchMyApplications(token);
        if (myApps.success && Array.isArray(myApps.data)) {
          const applied = myApps.data.some((app) => String(app.opportunity_id) === String(id));
          if (applied) {
            setHasApplied(true);
          }
        }
      }

      setLoading(false);
    }

    loadOpportunity();
  }, [id, token]);

  const handleApply = async () => {
    if (!token || !opportunity) return;

    setIsApplying(true);
    setApplyError(null);
    setApplySuccess(null);

    const result = await applyToOpportunity(opportunity.id, token);

    setIsApplying(false);

    if (result.success) {
      setHasApplied(true);
      setApplySuccess('Application submitted successfully! The opportunity owner will review your profile.');
    } else {
      setApplyError(result.message || 'Failed to submit application.');
      if (result.status === 409) {
        setHasApplied(true);
      }
    }
  };

  const handleDelete = async () => {
    if (!token || !opportunity) return;

    setIsDeleting(true);
    const result = await deleteOpportunity(opportunity.id, token);
    setIsDeleting(false);

    if (result.success) {
      navigate('/opportunities', {
        state: {
          successMessage: `Opportunity "${opportunity.title}" deleted successfully.`
        }
      });
    } else {
      setError(result.message || 'Failed to delete opportunity.');
      setShowDeleteModal(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrapper container">
        <div className="auth-loading-state">
          <div className="auth-spinner"></div>
          <p className="loading-text">Loading opportunity details...</p>
        </div>
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="page-wrapper container">
        <div className="placeholder-state card">
          <div className="placeholder-icon-circle alert-circle-error">
            <AlertCircle size={32} />
          </div>
          <h2 className="placeholder-title">Opportunity Not Found</h2>
          <p className="placeholder-desc">{error || 'This opportunity could not be retrieved.'}</p>
          <div className="placeholder-actions">
            <Link to="/opportunities" className="btn btn-primary">
              <ArrowLeft size={16} />
              <span>Back to Opportunities</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = isAuthenticated && user && String(opportunity.created_by) === String(user.id);
  const badgeInfo = getTypeBadge(opportunity.type);
  const formattedDeadline = formatDate(opportunity.deadline);
  const formattedCreatedAt = formatDate(opportunity.created_at);
  const deadlinePassed = isDeadlinePassed(opportunity.deadline);
  const BadgeIcon = badgeInfo.icon;

  return (
    <div className="page-wrapper container">
      {/* Back Navigation Link */}
      <div className="detail-back-bar">
        <Link to="/opportunities" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Opportunities</span>
        </Link>
      </div>

      {applySuccess && (
        <div className="auth-alert auth-alert-success" role="status">
          <CheckCircle2 size={18} className="alert-icon" />
          <span>{applySuccess}</span>
        </div>
      )}

      {applyError && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={18} className="alert-icon" />
          <span>{applyError}</span>
        </div>
      )}

      <div className="detail-layout-grid">
        {/* Main Content Column */}
        <div className="detail-main-col card">
          {/* Header */}
          <div className="detail-header">
            <div className="detail-badges-row">
              <span className={`badge ${badgeInfo.className}`}>
                <BadgeIcon size={13} />
                {badgeInfo.label}
              </span>

              {isOwner && (
                <span className="badge badge-neutral badge-owner-tag">
                  Created by You
                </span>
              )}

              {hasApplied && !isOwner && (
                <span className="badge badge-success">
                  <CheckCircle2 size={12} />
                  Applied
                </span>
              )}
            </div>

            <h1 className="detail-title">{opportunity.title}</h1>

            <div className="detail-meta-strip">
              <div className="meta-strip-item">
                <Clock size={15} />
                <span>Posted on {formattedCreatedAt || 'Unknown'}</span>
              </div>
              <div className="meta-strip-item">
                <User size={15} />
                <span>Creator ID #{opportunity.created_by}</span>
              </div>
            </div>
          </div>

          {/* Description Body */}
          <div className="detail-description-section">
            <h3 className="section-heading-sm">Opportunity Overview</h3>
            <div className="detail-body-text">
              {opportunity.description.split('\n').map((paragraph, idx) => (
                paragraph ? <p key={idx}>{paragraph}</p> : <br key={idx} />
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Column: Actions & Details */}
        <div className="detail-sidebar-col">
          {/* Action Card */}
          <div className="card detail-sidebar-card">
            <h3 className="sidebar-card-title">Opportunity Actions</h3>

            {/* Deadline Card Box */}
            <div className={`deadline-box ${deadlinePassed ? 'deadline-box-expired' : ''}`}>
              <div className="deadline-box-header">
                <Calendar size={16} />
                <span>Application Deadline</span>
              </div>
              <p className="deadline-box-value">
                {formattedDeadline || 'No explicit deadline specified'}
              </p>
              {deadlinePassed && (
                <span className="deadline-expired-warning">
                  This deadline has passed.
                </span>
              )}
            </div>

            {/* Action Buttons */}
            <div className="sidebar-action-stack">
              {isOwner ? (
                <>
                  {/* View Applicants for Creator */}
                  <Link 
                    to={`/opportunities/${opportunity.id}/applicants`}
                    className="btn btn-accent btn-full btn-lg"
                  >
                    <Users size={18} />
                    <span>View Applicants</span>
                  </Link>

                  <Link 
                    to={`/opportunities/${opportunity.id}/edit`} 
                    className="btn btn-secondary btn-full"
                  >
                    <Edit3 size={16} />
                    <span>Edit Opportunity</span>
                  </Link>

                  <button 
                    onClick={() => setShowDeleteModal(true)} 
                    className="btn btn-secondary btn-full btn-danger-action-solid"
                  >
                    <Trash2 size={16} />
                    <span>Delete Opportunity</span>
                  </button>
                </>
              ) : isAuthenticated ? (
                <div className="apply-section-container">
                  {hasApplied ? (
                    <div className="applied-status-box">
                      <div className="applied-icon-circle">
                        <CheckCircle2 size={24} className="text-success" />
                      </div>
                      <h4 className="applied-status-title">Application Submitted</h4>
                      <p className="applied-status-desc">
                        You have applied to this opportunity. Check your status anytime in your applications page.
                      </p>
                      <Link to="/applications" className="btn btn-secondary btn-full btn-sm" style={{ marginTop: '0.75rem' }}>
                        View My Applications
                      </Link>
                    </div>
                  ) : (
                    <>
                      <button 
                        className="btn btn-accent btn-full btn-lg"
                        onClick={handleApply}
                        disabled={isApplying}
                      >
                        {isApplying ? (
                          <span className="btn-loading-content">
                            <span className="btn-spinner"></span>
                            Submitting...
                          </span>
                        ) : (
                          <>
                            <Send size={18} />
                            <span>Apply for this Opportunity</span>
                          </>
                        )}
                      </button>
                      <p className="sub-helper-text">
                        Your profile name, email, branch, and year will be shared with the creator.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div className="auth-prompt-box">
                  <p className="auth-prompt-text">
                    Sign in with your student account to apply to this opportunity.
                  </p>
                  <Link 
                    to="/login" 
                    state={{ from: { pathname: `/opportunities/${opportunity.id}` } }}
                    className="btn btn-accent btn-full btn-lg"
                  >
                    <LogIn size={18} />
                    <span>Sign in to Apply</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Opportunity"
        message={`Are you sure you want to permanently delete "${opportunity.title}"?`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        loading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
