// src/pages/auth/LoginPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showMessage, setShowMessage] = useState('');

  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Mostrar mensaje de éxito del registro
  useEffect(() => {
    if (location.state?.message) {
      setShowMessage(location.state.message);
      // Limpiar el mensaje después de 5 segundos
      const timer = setTimeout(() => {
        setShowMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  // Redireccionar si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      const redirectTo = location.state?.from || ROUTES.ACCOUNT || '/account';
      navigate(redirectTo);
    }
  }, [isAuthenticated, navigate, location.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar errores cuando el usuario empiece a escribir
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validaciones básicas
    if (!formData.username.trim()) {
      setError('Por favor ingresa tu nombre de usuario');
      return;
    }

    if (!formData.password) {
      setError('Por favor ingresa tu contraseña');
      return;
    }

    setLoading(true);
    
    try {
      const result = await login(formData.username.trim(), formData.password);
      
      if (result.success) {
        // La redirección se maneja en el useEffect
        const redirectTo = location.state?.from || ROUTES.ACCOUNT || '/account';
        navigate(redirectTo);
      }
    } catch (err) {
      console.error('Login error:', err);
      
      // Manejar diferentes tipos de errores
      if (err.message.includes('Invalid credentials')) {
        setError('Usuario o contraseña incorrectos');
      } else if (err.message.includes('locked')) {
        setError('Tu cuenta está bloqueada. Contacta al administrador.');
      } else if (err.message.includes('disabled')) {
        setError('Tu cuenta está deshabilitada. Contacta al administrador.');
      } else {
        setError(err.message || 'Error al iniciar sesión. Por favor intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
            Iniciar Sesión
          </h2>
          <p className="mt-2 text-center text-sm text-gray-400">
            ¿No tienes cuenta?{' '}
            <Link
              to={ROUTES.REGISTER}
              className="font-medium text-blue-400 hover:text-blue-300 transition-colors"
            >
              Regístrate aquí
            </Link>
          </p>
        </div>
        
        <div className="wow-card p-8">
          {showMessage && (
            <div className="mb-6 bg-green-900/50 border border-green-500 rounded-md p-3">
              <p className="text-green-200 text-sm text-center">{showMessage}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-900/50 border border-red-500 rounded-md p-3">
                <p className="text-red-200 text-sm text-center">{error}</p>
              </div>
            )}
            
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-300">
                Nombre de Usuario
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-gray-800/50 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Tu nombre de usuario"
                value={formData.username}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300">
                Contraseña
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-gray-800/50 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Tu contraseña"
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-600 bg-gray-800 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-400">
                  Recordarme
                </label>
              </div>

              <div className="text-sm">
                <Link
                  to="/forgot-password"
                  className="font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading || !formData.username.trim() || !formData.password}
                className="wow-btn-primary w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="small" text="" />
                    <span className="ml-2">Iniciando sesión...</span>
                  </>
                ) : (
                  'Iniciar Sesión'
                )}
              </button>
            </div>

            <div className="text-center">
              <div className="text-sm text-gray-500">
                Al iniciar sesión, aceptas nuestros términos de servicio
              </div>
            </div>
          </form>
        </div>

        {/* Información adicional */}
        <div className="text-center text-xs text-gray-500">
          <p>¿Problemas para acceder?</p>
          <Link
            to="/support"
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            Contacta al soporte
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;