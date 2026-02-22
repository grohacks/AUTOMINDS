import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PatientList from './pages/PatientList';
import PatientDetail from './pages/PatientDetail';
import DocumentUpload from './pages/DocumentUpload';
import DocumentAnalytics from './pages/DocumentAnalytics';
import NurseReminders from './pages/NurseReminders';
import Sidebar from './components/Sidebar';
import AlertNotification from './components/AlertNotification';
import AgentChat from './components/AgentChat';

import ShiftReport from './pages/ShiftReport';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import DoctorDashboard from './pages/DoctorDashboard';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  return children;
};

const AppContent = () => {
  const { user, logout } = useAuth();
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (user) {
      const ws = new WebSocket('ws://localhost:8000/ws/alerts');

      ws.onopen = () => {
        console.log('Connected to Alert WebSocket');
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'ALERT') {
          setAlert(data);
          // Play sound or other notification
        }
      };

      ws.onclose = () => {
        console.log('Disconnected from Alert WebSocket');
      };

      return () => {
        ws.close();
      };
    }
  }, [user]);

  return (
    <div className="flex bg-slate-50 min-h-screen">
      {user && <Sidebar logout={logout} />}
      <div className={`flex-1 ${user ? 'ml-64' : ''}`}>
        <AlertNotification alert={alert} onClose={() => setAlert(null)} />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/patients" element={
            <ProtectedRoute>
              <PatientList />
            </ProtectedRoute>
          } />
          <Route path="/patients/:id" element={
            <ProtectedRoute>
              <PatientDetail />
            </ProtectedRoute>
          } />
          <Route path="/upload" element={
            <ProtectedRoute>
              <DocumentUpload />
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute>
              <DocumentAnalytics />
            </ProtectedRoute>
          } />
          <Route path="/report" element={
            <ProtectedRoute>
              <ShiftReport />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/doctor" element={
            <ProtectedRoute>
              <DoctorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/reminders" element={
            <ProtectedRoute>
              <NurseReminders />
            </ProtectedRoute>
          } />
        </Routes>
      </div>
      {user && <AgentChat />}
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
};

export default App;
