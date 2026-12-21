import { HelpCircle, Layers, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="page-wrapper container">
      <div className="placeholder-state card not-found-card">
        <div className="placeholder-icon-circle">
          <HelpCircle size={36} />
        </div>
        <span className="not-found-badge">Error 404</span>
        <h1 className="placeholder-title not-found-title">Page Not Found</h1>
        <p className="placeholder-desc">
          Looks like this page doesn't exist or has been moved to a new address.
        </p>
        <div className="placeholder-actions">
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            <span>Back to Home</span>
          </Link>
          <Link to="/opportunities" className="btn btn-secondary">
            <Layers size={16} />
            <span>Explore Opportunities</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
