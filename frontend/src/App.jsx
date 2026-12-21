import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/routes/ProtectedRoute';
import AdminRoute from './components/routes/AdminRoute';

import LandingPage from './pages/LandingPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import OpportunityDetailPage from './pages/OpportunityDetailPage';
import OpportunityApplicantsPage from './pages/OpportunityApplicantsPage';
import CreateOpportunityPage from './pages/CreateOpportunityPage';
import EditOpportunityPage from './pages/EditOpportunityPage';
import MyOpportunitiesPage from './pages/MyOpportunitiesPage';
import DashboardPage from './pages/DashboardPage';
import ApplicationsPage from './pages/ApplicationsPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminPage from './pages/AdminPage';
import NotFoundPage from './pages/NotFoundPage';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/opportunities" element={<OpportunitiesPage />} />
              <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected Opportunity Management Routes */}
              <Route 
                path="/opportunities/create" 
                element={
                  <ProtectedRoute>
                    <CreateOpportunityPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/opportunities/:id/edit" 
                element={
                  <ProtectedRoute>
                    <EditOpportunityPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/opportunities/:id/applicants" 
                element={
                  <ProtectedRoute>
                    <OpportunityApplicantsPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/my-opportunities" 
                element={
                  <ProtectedRoute>
                    <MyOpportunitiesPage />
                  </ProtectedRoute>
                } 
              />

              {/* Protected Student Routes */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/applications" 
                element={
                  <ProtectedRoute>
                    <ApplicationsPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                } 
              />

              {/* Protected Admin Routes */}
              <Route 
                path="/admin" 
                element={
                  <AdminRoute>
                    <AdminPage />
                  </AdminRoute>
                } 
              />

              {/* 404 Catch-All */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
