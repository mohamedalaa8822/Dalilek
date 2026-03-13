import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import RealEstateAdmin from './pages/AdminDashboard.jsx';
import AuthModals from './pages/AuthPage.jsx';
import MapPage from './pages/MapPage.jsx';

export default function App() {
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!user ? <AuthModals onLogin={handleLogin} /> : <Navigate to={user.role === 'admin' ? '/dashboard' : '/map'} replace />} />
        
        {/* Protected Admin Route */}
        <Route path="/dashboard" element={user?.role === 'admin' ? <RealEstateAdmin onLogout={handleLogout} /> : <Navigate to="/login" replace />} />
        
        {/* Protected User Map Route */}
        <Route path="/map" element={user && user.role !== 'admin' ? <MapPage onLogout={handleLogout} /> : <Navigate to="/login" replace />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
