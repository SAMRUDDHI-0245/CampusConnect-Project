import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Layers, 
  Calendar, 
  Clock, 
  ArrowRight, 
  Edit3, 
  Trash2, 
  Users, 
  AlertCircle, 
  CheckCircle2,
  FolderGit2
} from 'lucide-react';
import { fetchOpportunities, deleteOpportunity } from '../services/opportunityApi';
import { useAuth } from '../hooks/useAuth';
import { getTypeBadge, formatDate, isDeadlinePassed } from '../utils/opportunityUtils';
import ConfirmModal from '../components/common/ConfirmModal';

export default function MyOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  // Deletion Modal
  const [opportunityToDelete, setOpportunityToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { user, token } = useAuth();

  const loadMyOpportunities = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const result = await fetchOpportunities();
    if (result.success && Array.isArray(result.data)) {
      const owned = result.data.filter((item) => String(item.created_by) === String(user.id));
      setOpportunities(owned);
    } else {
      setError(result.message || 'Unable to load your opportunities.');
    }

    setLoading(false);
  };

  useEffect(() => {
    loadMyOpportunities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleDeleteConfirm = async () => {
    if (!opportunityToDelete || !token) return;

    setIsDeleting(true);
    const result = await deleteOpportunity(opportunityToDelete.id, token);
    setIsDeleting(false);

    if (result.success) {
      setOpportunities((prev) => prev.filter((item) => item.id !== opportunityToDelete.id));
      setSuccessMessage(`Opportunity "${opportunityToDelete.title}" deleted successfully.`);
      setOpportunityToDelete(null);
    } else {
      setError(result.message || 'Failed to delete opportunity.');
      setOpportunityToDelete(null);
    }
  };

  return (
    <div className="page-wrapper container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="header-pill-badge">
            <FolderGit2 size={13} />
            <span>Postings & Recruitment</span>
          </div>
          <h1 className="page-title">My Created Opportunities</h1>
          <p className="page-subtitle">
            Manage your published project collaboration calls, teams, and track applicant submissions.
          </p>
        </div>

        <div className="page-header-actions">
          <Link to="/opportunities/create" className="btn btn-accent">
            <Plus size={18} />
            <span>Post New Opportunity</span>
          </Link>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="auth-alert auth-alert-success" role="status">
          <CheckCircle2 size={18} className="alert-icon" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Error Notification */}
      {error && (
        <div className="auth-alert auth-alert-error" role="alert">
          <AlertCircle size={18} className="alert-icon" />
          <span>{error}</span>
        </div>
      )}

      {/* Content Area */}
      <div className="my-opportunities-content">
        {loading ? (
          <div className="feed-loading-state">
            <div className="auth-spinner"></div>
            <p className="loading-text">Loading your posted opportunities...</p>
          </div>
        ) : opportunities.length === 0 ? (
          /* Empty State */
          <div className="placeholder-state card">
            <div className="placeholder-icon-circle">
              <FolderGit2 size={32} />
            </div>
            <h3 className="placeholder-title">You haven't created any opportunities yet</h3>
            <p className="placeholder-desc">
              Looking for collaborators, hackathon teammates, or campus event organizers? Post your opening now.
            </p>
            <div className="placeholder-actions">
              <Link to="/opportunities/create" className="btn btn-accent">
                <Plus size={16} />
                <span>Create an Opportunity</span>
              </Link>
              <Link to="/opportunities" className="btn btn-secondary">
                <Layers size={16} />
                <span>Explore Opportunities</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="my-opportunities-list">
            <div className="feed-meta-bar">
              <span className="feed-count-text">
                You have created <strong>{opportunities.length}</strong> {opportunities.length === 1 ? 'opportunity' : 'opportunities'}
              </span>
            </div>

            <div className="my-opps-grid">
              {opportunities.map((opp) => {
                const typeBadge = getTypeBadge(opp.type);
                const TypeIcon = typeBadge.icon;
                const formattedDeadline = formatDate(opp.deadline);
                const formattedCreatedAt = formatDate(opp.created_at);
                const deadlinePassed = isDeadlinePassed(opp.deadline);

                return (
                  <div key={opp.id} className="card my-opp-card">
                    <div className="my-opp-card-header">
                      <div className="my-opp-badges">
                        <span className={`badge ${typeBadge.className}`}>
                          <TypeIcon size={12} />
                          {typeBadge.label}
                        </span>
                        {formattedDeadline && (
                          <span className={`opportunity-deadline-tag ${deadlinePassed ? 'deadline-expired' : ''}`}>
                            <Calendar size={13} />
                            <span>{deadlinePassed ? 'Expired: ' : 'Deadline: '}{formattedDeadline}</span>
                          </span>
                        )}
                      </div>

                      <div className="my-opp-date">
                        <Clock size={13} className="text-muted" />
                        <span>{formattedCreatedAt || 'Recently'}</span>
                      </div>
                    </div>

                    <div className="my-opp-card-body">
                      <h3 className="my-opp-title">
                        <Link to={`/opportunities/${opp.id}`}>
                          {opp.title}
                        </Link>
                      </h3>
                      <p className="my-opp-desc">
                        {opp.description}
                      </p>
                    </div>

                    <div className="my-opp-card-footer">
                      <Link 
                        to={`/opportunities/${opp.id}/applicants`}
                        className="btn btn-accent btn-sm"
                      >
                        <Users size={15} />
                        <span>View Applicants</span>
                      </Link>

                      <div className="my-opp-secondary-actions">
                        <Link 
                          to={`/opportunities/${opp.id}/edit`}
                          className="btn btn-ghost btn-sm btn-icon-only"
                          title="Edit Opportunity"
                          aria-label="Edit Opportunity"
                        >
                          <Edit3 size={15} />
                        </Link>
                        <button 
                          onClick={() => setOpportunityToDelete(opp)}
                          className="btn btn-ghost btn-sm btn-icon-only btn-danger-action"
                          title="Delete Opportunity"
                          aria-label="Delete Opportunity"
                        >
                          <Trash2 size={15} />
                        </button>
                        <Link 
                          to={`/opportunities/${opp.id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          <span>View</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={Boolean(opportunityToDelete)}
        title="Delete Opportunity"
        message={`Are you sure you want to permanently delete "${opportunityToDelete?.title}"? All submitted applications for this posting will be affected.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        loading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setOpportunityToDelete(null)}
      />
    </div>
  );
}
