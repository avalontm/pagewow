// src/components/auth/AdminRoute.jsx
import React from 'react';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import authService from '../../services/authService';

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Verificando permisos..." />
      </div>
    );
  }

  // Verificar si el usuario está autenticado
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="wow-card p-8 max-w-md text-center">
          <div className="text-red-400 text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-white mb-4">
            Acceso Requerido
          </h2>
          <p className="text-gray-400 mb-6">
            Debes iniciar sesión para acceder al panel de administración.
          </p>
          <button
            onClick={() => window.location.href = '/login'}
            className="wow-btn-primary"
          >
            Iniciar Sesión
          </button>
        </div>
      </div>
    );
  }

  // Verificar permisos de administrador usando la nueva información
  const hasAdminAccess = user.hasAdminAccess || authService.hasAdminAccess();
  const userGMLevel = user.gmlevel || authService.getUserGMLevel();
  const userRole = user.role || authService.getUserRole();
  
  if (!hasAdminAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="wow-card p-8 max-w-md text-center">
          <div className="text-red-400 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-4">
            Acceso Denegado
          </h2>
          <p className="text-gray-400 mb-2">
            No tienes permisos para acceder al panel de administración.
          </p>
          <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 mb-6">
            <div className="text-red-400 text-sm">
              <div className="mb-1">
                <strong>Tu nivel actual:</strong> {userRole} (GM Level {userGMLevel})
              </div>
              <div>
                <strong>Requerido:</strong> Administrador (GM Level 3+)
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => window.history.back()}
              className="wow-btn-secondary flex-1"
            >
              Volver
            </button>
            <button
              onClick={() => window.location.href = '/'}
              className="wow-btn-primary flex-1"
            >
              Inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Si todo está bien, renderizar el componente hijo
  return <>{children}</>;
};

export default AdminRoute;