// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/common/ToastProvider';
import { ConfigProvider } from './components/providers/ConfigProvider'; 

// Componentes principales
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/common/LoadingSpinner';
import ScrollToTop from './components/common/ScrollToTop';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminRoute from './components/auth/AdminRoute'; 

// Páginas existentes
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import RankingsPage from './pages/RankingsPage';
import GuildsPage from './pages/GuildsPage';
import GuildDetailPage from './pages/GuildDetailPage';
import PlayerDetailPage from './pages/PlayerDetailPage';
import AccountPage from './pages/AccountPage';
import ProfilePage from './pages/ProfilePage';
import CreateCharacterPage from './pages/CreateCharacterPage';
import NotFoundPage from './pages/NotFoundPage';

// Página del Armory
import ArmoryPage from './pages/ArmoryPage';

// *** NUEVA PÁGINA DE LA TIENDA ***
import StorePage from './pages/StorePage';

// Páginas de administración
import AdminStarterPackPage from './pages/AdminStarterPackPage';

// Estilos
import './styles/index.css';
import './styles/wow-theme.css';

// Constantes actualizadas
import { ROUTES } from './utils/constants';

function App() {
  return (
    <ConfigProvider>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <ScrollToTop />
            
            <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
              <Navbar />
              
              <main className="flex-grow">
                <React.Suspense 
                  fallback={
                    <div className="flex items-center justify-center min-h-96">
                      <LoadingSpinner size="large" />
                    </div>
                  }
                >
                  <Routes>
                    {/* Rutas públicas */}
                    <Route path={ROUTES.HOME} element={<HomePage />} />
                    <Route path={ROUTES.LOGIN} element={<LoginPage />} />
                    <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
                    <Route path={ROUTES.RANKINGS} element={<RankingsPage />} />
                    <Route path={ROUTES.GUILDS} element={<GuildsPage />} />
                    <Route path={ROUTES.GUILD_DETAIL} element={<GuildDetailPage />} />
                    <Route path={ROUTES.PLAYER_DETAIL} element={<PlayerDetailPage />} />
                    
                    {/* Ruta del Armory */}
                    <Route path={ROUTES.ARMORY} element={<ArmoryPage />} />
                    
                    {/* *** NUEVA RUTA DE LA TIENDA *** */}
                    <Route 
                      path={ROUTES.STORE || '/store'} 
                      element={
                        <ProtectedRoute>
                          <StorePage />
                        </ProtectedRoute>
                      } 
                    />
                    
                    {/* Rutas protegidas existentes */}
                    <Route 
                      path={ROUTES.PROFILE} 
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route 
                      path={ROUTES.ACCOUNT} 
                      element={
                        <ProtectedRoute>
                          <AccountPage />
                        </ProtectedRoute>
                      } 
                    />

                    <Route 
                      path={ROUTES.CREATE_CHARACTER || '/create-character'} 
                      element={
                        <ProtectedRoute>
                          <CreateCharacterPage />
                        </ProtectedRoute>
                      } 
                    />

                    {/* Rutas de administración */}
                    <Route 
                      path={ROUTES.ADMIN_STARTER_PACK || '/admin/starter-pack'} 
                      element={
                        <AdminRoute>
                          <AdminStarterPackPage />
                        </AdminRoute>
                      } 
                    />

                    {/* Panel de administración general */}
                    <Route 
                      path={ROUTES.ADMIN || '/admin'} 
                      element={
                        <AdminRoute>
                          <Navigate to="/admin/starter-pack" replace />
                        </AdminRoute>
                      } 
                    />

                    {/* Redirecciones */}
                    <Route path="/home" element={<Navigate to={ROUTES.HOME} replace />} />
                    <Route path="/ranking" element={<Navigate to={ROUTES.RANKINGS} replace />} />
                    <Route path="/armory" element={<Navigate to={ROUTES.RANKINGS} replace />} />
                    <Route path="/shop" element={<Navigate to={ROUTES.STORE || '/store'} replace />} />
                    <Route path="/tienda" element={<Navigate to={ROUTES.STORE || '/store'} replace />} />
                    
                    {/* 404 */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </React.Suspense>
              </main>
              
              <Footer />
            </div>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;