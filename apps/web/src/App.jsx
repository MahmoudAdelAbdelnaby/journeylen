import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useAuthStore';
import HubLayout from './components/layout/HubLayout';
import AuthView from './components/auth/AuthView';
import DashboardView from './components/campaigns/DashboardView';
import CampaignListView from './components/campaigns/CampaignListView';
import CampaignWizardView from './components/campaigns/CampaignWizardView';
import CampaignDetailView from './components/campaigns/CampaignDetailView';
import AdminCenter from './components/admin/AdminCenter';

const ProtectedRoute = ({ children, requireRole }) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated) return <Navigate to="/auth" />;
  if (requireRole && user?.role !== requireRole) return <Navigate to="/" />;
  
  return children;
};

function App() {
  const { loadUser } = useAuthStore();
  
  React.useEffect(() => {
    loadUser();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthView />} />
        
        <Route path="/" element={<ProtectedRoute><HubLayout /></ProtectedRoute>}>
          <Route index element={<DashboardView />} />
          <Route path="campaigns" element={<CampaignListView />} />
          <Route path="campaigns/new" element={<CampaignWizardView />} />
          <Route path="campaigns/:id" element={<CampaignDetailView />} />
          <Route path="admin" element={
            <ProtectedRoute requireRole="platform_admin">
              <AdminCenter />
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
