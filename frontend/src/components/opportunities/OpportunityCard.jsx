import { Link } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  ArrowRight, 
  Edit3, 
  Trash2 
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getTypeBadge, formatDate, isDeadlinePassed } from '../../utils/opportunityUtils';

export default function OpportunityCard({ opportunity, onDelete }) {
  const { user, isAuthenticated } = useAuth();

  const isOwner = isAuthenticated && user && String(opportunity.created_by) === String(user.id);
  const badgeInfo = getTypeBadge(opportunity.type);
  const formattedDeadline = formatDate(opportunity.deadline);
  const formattedCreatedAt = formatDate(opportunity.created_at);
  const deadlinePassed = isDeadlinePassed(opportunity.deadline);
  const BadgeIcon = badgeInfo.icon;

  return (
    <div className="card opportunity-card card-hover">
      {/* Top Meta: Type Badge & Owner Indicator */}
      <div className="opportunity-card-header">
        <div className="opportunity-badge-group">
          <span className={`badge ${badgeInfo.className}`}>
            <BadgeIcon size={12} />
            {badgeInfo.label}
          </span>
          {isOwner && (
            <span className="badge badge-neutral badge-owner-tag">
              Your Post
            </span>
          )}
        </div>

        {/* Deadline Indicator if available */}
        {formattedDeadline && (
          <div className={`opportunity-deadline-tag ${deadlinePassed ? 'deadline-expired' : ''}`}>
            <Calendar size={13} />
            <span>{deadlinePassed ? 'Expired: ' : 'Deadline: '}{formattedDeadline}</span>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="opportunity-card-body">
        <h3 className="opportunity-card-title">
          <Link to={`/opportunities/${opportunity.id}`} className="opportunity-title-link">
            {opportunity.title}
          </Link>
        </h3>
        <p className="opportunity-card-desc">
          {opportunity.description}
        </p>
      </div>

      {/* Card Footer: Metadata & Actions */}
      <div className="opportunity-card-footer">
        <div className="opportunity-meta-date">
          <Clock size={13} />
          <span>Posted {formattedCreatedAt || 'recently'}</span>
        </div>

        <div className="opportunity-actions-group">
          {isOwner ? (
            <div className="owner-action-buttons">
              <Link 
                to={`/opportunities/${opportunity.id}/edit`} 
                className="btn btn-ghost btn-sm btn-icon-only"
                title="Edit Opportunity"
                aria-label="Edit Opportunity"
              >
                <Edit3 size={15} />
              </Link>
              <button 
                onClick={() => onDelete(opportunity)} 
                className="btn btn-ghost btn-sm btn-icon-only btn-danger-action"
                title="Delete Opportunity"
                aria-label="Delete Opportunity"
              >
                <Trash2 size={15} />
              </button>
              <Link to={`/opportunities/${opportunity.id}`} className="btn btn-secondary btn-sm">
                <span>View</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <Link to={`/opportunities/${opportunity.id}`} className="btn btn-secondary btn-sm">
              <span>View Details</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
