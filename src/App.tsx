import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import VerifyEmail from './pages/VerifyEmail';
import Onboarding from './pages/Onboarding';
import Network from './pages/Network';
import Jobs from './pages/Jobs';
import Mentorship from './pages/Mentorship';
import OfficeBearers from './pages/OfficeBearers';
import AlumniMap from './pages/AlumniMap';
import Offers from './pages/Offers';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Routes with main layout (header/footer) */}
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

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Auth routes without main layout */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute allowIncomplete>
                <Onboarding />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
