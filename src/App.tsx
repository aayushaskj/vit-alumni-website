import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Network from './pages/Network';
import Jobs from './pages/Jobs';
import Mentorship from './pages/Mentorship';
import OfficeBearers from './pages/OfficeBearers';
import AlumniMap from './pages/AlumniMap';
import Offers from './pages/Offers';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import DevTools from './components/DevTools';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          
          {/* Routes with main layout */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="network" element={<Network />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="mentorship" element={<Mentorship />} />
            <Route path="office-bearers" element={<OfficeBearers />} />
            <Route path="alumni-map" element={<AlumniMap />} />
            <Route path="offers" element={<Offers />} />
            
            {/* Protected routes */}
            <Route 
              path="profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
            
            {/* 404 page */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Router>
      <DevTools />
    </AuthProvider>
  );
}

export default App;