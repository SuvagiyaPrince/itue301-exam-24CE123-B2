import { lazy, Suspense, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSkeleton from './components/LoadingSkeleton';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const isAuthPage = location.pathname === '/';

  return (
    <div className="saas-shell">
      {!isAuthPage && (
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      )}

      <div
        className="saas-main-wrap"
        style={isAuthPage ? { marginLeft: 0 } : undefined}
      >
        {!isAuthPage && (
          <NavBar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />
        )}

        <main className={isAuthPage ? '' : 'saas-content'}>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/book"
              element={
                <ProtectedRoute>
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute>
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute requiredRole="agent">
                  <Suspense fallback={<LoadingSkeleton count={4} />}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </div>
    </div>
  );
}
