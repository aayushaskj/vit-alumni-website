import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Network from './pages/Network';
import OfficeBearers from './pages/OfficeBearers';
import Jobs from './pages/Jobs';
import AlumniMap from './pages/AlumniMap';
import Login from './pages/Login';
import Mentorship from './pages/Mentorship';
import Offers from './pages/Offers';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="network" element={<Network />} />
        <Route path="office-bearers" element={<OfficeBearers />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="alumni-map" element={<AlumniMap />} />
        <Route path="mentorship" element={<Mentorship />} />
        <Route path="offers" element={<Offers />} />
        <Route path="profile" element={<Profile />} />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;