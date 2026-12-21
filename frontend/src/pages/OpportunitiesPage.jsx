import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  X, 
  Layers, 
  AlertCircle, 
  RefreshCw, 
  CheckCircle2, 
  Sparkles,
  Filter
} from 'lucide-react';
import { fetchOpportunities, deleteOpportunity } from '../services/opportunityApi';
import { useAuth } from '../hooks/useAuth';
import OpportunityCard from '../components/opportunities/OpportunityCard';
import ConfirmModal from '../components/common/ConfirmModal';

const OPPORTUNITY_TYPES = [
  { key: 'ALL', label: 'All Types' },
  { key: 'PROJECT', label: 'Projects' },
  { key: 'TEAM', label: 'Team Calls' },
  { key: 'EVENT', label: 'Events' },
  { key: 'OTHER', label: 'Other' }
];

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');

  // Deletion Modal State
  const [deletingOpportunity, setDeletingOpportunity] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { isAuthenticated, token } = useAuth();
  const location = useLocation();

  // Check for flash messages from create/edit/delete
  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessNotice(location.state.successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    const result = await fetchOpportunities();
    if (result.success) {
      setOpportunities(result.data);
    } else {
      setError(result.message || 'Unable to load opportunities right now.');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered & Searched Opportunities
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter((item) => {
      // 1. Type filter
      const matchesType = selectedType === 'ALL' || item.type === selectedType;

      // 2. Search query match
      const query = searchQuery.toLowerCase().trim();
      if (!query) return matchesType;

      const titleMatch = item.title?.toLowerCase().includes(query);
      const descMatch = item.description?.toLowerCase().includes(query);
      const typeMatch = item.type?.toLowerCase().includes(query);

      return matchesType && (titleMatch || descMatch || typeMatch);
    });
  }, [opportunities, selectedType, searchQuery]);

  const handleDeleteRequest = (opportunity) => {
    setDeletingOpportunity(opportunity);
  };

  const handleConfirmDelete = async () => {
    if (!deletingOpportunity || !token) return;

    setIsDeleting(true);
    const result = await deleteOpportunity(deletingOpportunity.id, token);
    setIsDeleting(false);

    if (result.success) {
      setOpportunities((prev) => prev.filter((item) => item.id !== deletingOpportunity.id));
      setSuccessNotice(`Opportunity "${deletingOpportunity.title}" deleted successfully.`);
      setDeletingOpportunity(null);
    } else {
      setError(result.message || 'Failed to delete opportunity.');
      setDeletingOpportunity(null);
    }
  };

  return (
    <div className="page-wrapper container">
      {/* Top Banner Notice */}
      {successNotice && (
        <div className="auth-alert auth-alert-success" role="status">
          <CheckCircle2 size={18} className="alert-icon" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Header */}
      <div className="page-header">
        <div>
          <div className="header-pill-badge">
            <Sparkles size={13} />
            <span>Campus Feed</span>
          </div>
          <h1 className="page-title">Explore Opportunities</h1>
          <p className="page-subtitle">
            Discover real student projects, hackathon teams, and campus events.
          </p>
        </div>

        <div>
          <Link 
            to={isAuthenticated ? "/opportunities/create" : "/login"} 
            className="btn btn-accent btn-lg"
          >
            <Plus size={18} />
            <span>Post Opportunity</span>
          </Link>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="feed-controls-card card">
        <div className="search-input-wrapper">
          <Search size={18} className="search-input-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by title, description, or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              className="search-clear-btn" 
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Type Filter Pills */}
        <div className="filter-pills-group" role="tablist" aria-label="Opportunity types">
          {OPPORTUNITY_TYPES.map((type) => {
            const isActive = selectedType === type.key;
            return (
              <button
                key={type.key}
                type="button"
                className={`filter-pill ${isActive ? 'filter-pill-active' : ''}`}
                onClick={() => setSelectedType(type.key)}
                role="tab"
                aria-selected={isActive}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Feed Section */}
      <div className="opportunities-feed-container">
        {loading ? (
          <div className="feed-loading-state">
            <div className="auth-spinner"></div>
            <p className="loading-text">Loading campus opportunities...</p>
          </div>
        ) : error ? (
          <div className="placeholder-state card">
            <div className="placeholder-icon-circle alert-circle-error">
              <AlertCircle size={32} />
            </div>
            <h3 className="placeholder-title">Unable to load opportunities right now</h3>
            <p className="placeholder-desc">{error}</p>
            <div className="placeholder-actions">
              <button onClick={loadData} className="btn btn-secondary">
                <RefreshCw size={16} />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        ) : opportunities.length === 0 ? (
          /* Empty Database State */
          <div className="placeholder-state card">
            <div className="placeholder-icon-circle">
              <Layers size={32} />
            </div>
            <h3 className="placeholder-title">No opportunities yet</h3>
            <p className="placeholder-desc">
              Be the first student to publish a project, team call, or campus initiative.
            </p>
            <div className="placeholder-actions">
              <Link 
                to={isAuthenticated ? "/opportunities/create" : "/login"} 
                className="btn btn-accent"
              >
                <Plus size={16} />
                <span>Create Opportunity</span>
              </Link>
            </div>
          </div>
        ) : filteredOpportunities.length === 0 ? (
          /* No Search/Filter Results */
          <div className="placeholder-state card">
            <div className="placeholder-icon-circle">
              <Filter size={32} />
            </div>
            <h3 className="placeholder-title">No matching opportunities</h3>
            <p className="placeholder-desc">
              No active opportunities matched your search "{searchQuery}" in category "{selectedType}".
            </p>
            <div className="placeholder-actions">
              <button 
                onClick={() => { setSearchQuery(''); setSelectedType('ALL'); }} 
                className="btn btn-secondary"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="feed-meta-bar">
              <span className="feed-count-text">
                Showing <strong>{filteredOpportunities.length}</strong> {filteredOpportunities.length === 1 ? 'opportunity' : 'opportunities'}
                {selectedType !== 'ALL' && ` in ${selectedType}`}
                {searchQuery && ` matching "${searchQuery}"`}
              </span>
            </div>

            <div className="opportunities-grid">
              {filteredOpportunities.map((opportunity) => (
                <OpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                  onDelete={handleDeleteRequest}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingOpportunity}
        title="Delete Opportunity"
        message={`Are you sure you want to permanently delete "${deletingOpportunity?.title}"? All submitted applications for this post will also be removed.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingOpportunity(null)}
      />
    </div>
  );
}
