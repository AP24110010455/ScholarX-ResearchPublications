import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitPaper from './pages/SubmitPaper';
import PaperDetails from './pages/PaperDetails';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Chatbot from './components/Chatbot';
import { useLocation } from 'react-router-dom';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-slate-50 relative">
          <Navbar />
          <main className="flex-grow pt-16 relative">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/submit" element={
                <ProtectedRoute roles={['Researcher', 'Admin', 'Super Admin']}>
                  <SubmitPaper />
                </ProtectedRoute>
              } />
              <Route path="/papers/:id" element={
                <ProtectedRoute>
                  <PaperDetails />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
          <Chatbot />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
