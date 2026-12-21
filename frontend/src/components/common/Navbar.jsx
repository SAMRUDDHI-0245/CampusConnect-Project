import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { 
  Menu, 
  X, 
  Layers, 
  Compass, 
  LayoutDashboard, 
  FileText, 
  User, 
  LogOut, 
  ShieldCheck, 
  LogIn, 
  UserPlus
} from 'lucide-react';
import { getUserInitials } from '../../utils/opportunityUtils';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const initials = getUserInitials(user?.name);

  return (
    <header className="navbar-header">
      <div className="container">
        <div className="navbar-content">
          {/* Left: Brand + Desktop Links with 24px spacing */}
          <div className="navbar-left">
            {/* Logo / Brand */}
            <Link to="/" className="navbar-brand" onClick={closeMobileMenu}>
              <div className="brand-icon-wrapper">
                <Layers className="brand-icon" size={20} />
              </div>
              <span className="brand-name">Campus<span className="brand-accent">Connect</span></span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="nav-links-desktop" aria-label="Main Navigation">
              <NavLink 
                to="/" 
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
              >
                Home
              </NavLink>
              <NavLink 
                to="/opportunities" 
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
              >
                Opportunities
              </NavLink>
              
              {isAuthenticated && (
                <>
                  <NavLink 
                    to="/dashboard" 
                    className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  >
                    Dashboard
                  </NavLink>
                  <NavLink 
                    to="/applications" 
                    className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  >
                    Applications
                  </NavLink>
                  <NavLink 
                    to="/profile" 
                    className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  >
                    Profile
                  </NavLink>
                </>
              )}

              {isAdmin && (
                <NavLink 
                  to="/admin" 
                  className={({ isActive }) => `nav-link nav-link-admin ${isActive ? 'nav-link-active' : ''}`}
                >
                  <ShieldCheck size={16} />
                  Admin
                </NavLink>
              )}
            </nav>
          </div>

          {/* Desktop Action Buttons */}
          <div className="nav-actions-desktop">
            {!isAuthenticated ? (
              <div className="auth-buttons-group">
                <Link to="/login" className="btn btn-ghost btn-sm">
                  <LogIn size={16} />
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  <UserPlus size={16} />
                  Register
                </Link>
              </div>
            ) : (
              <div className="user-menu-desktop">
                <Link to="/profile" className="user-profile-pill" title="View Profile">
                  <div className="user-avatar-sm user-avatar-initials-mini">
                    <span>{initials}</span>
                  </div>
                  <span className="user-display-name">{user?.name || 'My Profile'}</span>
                </Link>
                <button 
                  onClick={handleLogout} 
                  className="btn btn-ghost btn-sm btn-logout" 
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer / Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-menu-backdrop" onClick={closeMobileMenu}>
          <div className="mobile-menu-panel" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-nav-links">
              <NavLink 
                to="/" 
                className={({ isActive }) => `mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                onClick={closeMobileMenu}
              >
                <Compass size={18} />
                <span>Home</span>
              </NavLink>
              
              <NavLink 
                to="/opportunities" 
                className={({ isActive }) => `mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                onClick={closeMobileMenu}
              >
                <Layers size={18} />
                <span>Opportunities</span>
              </NavLink>

              {isAuthenticated && (
                <>
                  <NavLink 
                    to="/dashboard" 
                    className={({ isActive }) => `mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    <LayoutDashboard size={18} />
                    <span>Dashboard</span>
                  </NavLink>
                  
                  <NavLink 
                    to="/applications" 
                    className={({ isActive }) => `mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    <FileText size={18} />
                    <span>Applications</span>
                  </NavLink>

                  <NavLink 
                    to="/profile" 
                    className={({ isActive }) => `mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                    onClick={closeMobileMenu}
                  >
                    <User size={18} />
                    <span>Profile</span>
                  </NavLink>
                </>
              )}

              {isAdmin && (
                <NavLink 
                  to="/admin" 
                  className={({ isActive }) => `mobile-nav-item ${isActive ? 'mobile-nav-item-active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <ShieldCheck size={18} />
                  <span>Admin Panel</span>
                </NavLink>
              )}
            </div>

            <div className="mobile-menu-footer">
              {!isAuthenticated ? (
                <div className="mobile-auth-stack">
                  <Link 
                    to="/login" 
                    className="btn btn-secondary btn-full"
                    onClick={closeMobileMenu}
                  >
                    <LogIn size={18} />
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="btn btn-primary btn-full"
                    onClick={closeMobileMenu}
                  >
                    <UserPlus size={18} />
                    Register
                  </Link>
                </div>
              ) : (
                <button 
                  onClick={handleLogout}
                  className="btn btn-secondary btn-full btn-danger-subtle"
                >
                  <LogOut size={18} />
                  Logout ({user?.name})
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
