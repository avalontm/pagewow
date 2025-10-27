// src/pages/auth/RegisterPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [usernameCheck, setUsernameCheck] = useState({
    checking: false,
    available: null,
    message: ''
  });

  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redireccionar si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      navigate(ROUTES.ACCOUNT || '/account');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Limpiar errores cuando el usuario empiece a escribir
    if (error) setError('');

    // Verificar disponibilidad del username en tiempo real
    if (name === 'username' && value.length >= 3) {
      checkUsernameAvailability(value);
    } else if (name === 'username') {
      setUsernameCheck({ checking: false, available: null, message: '' });
    }
  };

  const checkUsernameAvailability = async (username) => {
    if (username.length < 3 || username.length > 32) return;

    setUsernameCheck({ checking: true, available: null, message: '' });

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3000/api'}/auth/check-username/${username}`);
      const data = await response.json();

      if (data.success) {
        setUsernameCheck({
          checking: false,
          available: data.available,
          message: data.reason || (data.available ? 'Username available' : 'Username taken')
        });
      }
    } catch (error) {
      setUsernameCheck({
        checking: false,
        available: null,
        message: 'Error checking username'
      });
    }
  };

  const validateForm = () => {
    // Validar username
    if (formData.username.length < 3) {
      return 'El nombre de usuario debe tener al menos 3 caracteres';
    }
    if (formData.username.length > 32) {
      return 'El nombre de usuario no puede tener más de 32 caracteres';
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(formData.username)) {
      return 'El nombre de usuario solo puede contener letras, números, guiones y guiones bajos';
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      return 'Por favor ingresa un email válido';
    }

    // Validar contraseña
    if (formData.password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres';
    }

    // Validar confirmación
    if (formData.password !== formData.confirmPassword) {
      return 'Las contraseñas no coinciden';
    }

    // Verificar disponibilidad del username
    if (usernameCheck.available === false) {
      return 'El nombre de usuario no está disponible';
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validar formulario
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    
    try {
      const result = await register({
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });

      if (result.success) {
        navigate(ROUTES.LOGIN, { 
          state: { 
            message: 'Cuenta creada exitosamente. Ya puedes iniciar sesión.',
            type: 'success'
          } 
        });
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.message || 'Error al crear la cuenta. Por favor intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const getUsernameStatusColor = () => {
    if (usernameCheck.checking) return 'text-yellow-400';
    if (usernameCheck.available === true) return 'text-green-400';
    if (usernameCheck.available === false) return 'text-red-400';
    return 'text-gray-400';
  };

  const getUsernameStatusIcon = () => {
    if (usernameCheck.checking) return '⏳';
    if (usernameCheck.available === true) return '✅';
    if (usernameCheck.available === false) return '❌';
    return '';
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-white">
            Crear Cuenta
          </h2>
          <p className="mt-2 text-center text-sm text-gray-400">
            ¿Ya tienes cuenta?{' '}
            <Link
              to={ROUTES.LOGIN}
              className="font-medium text-blue-400 hover:text-blue-300 transition-colors"
            >
              Inicia sesión aquí
            </Link>
          </p>
        </div>
        
        <div className="wow-card p-8">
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
              <div className="relative">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  minLength={3}
                  maxLength={32}
                  pattern="[a-zA-Z0-9_-]+"
                  className="mt-1 appearance-none relative block w-full px-3 py-2 pr-10 border border-gray-600 placeholder-gray-500 text-white bg-gray-800/50 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="3-32 caracteres (letras, números, _, -)"
                  value={formData.username}
                  onChange={handleChange}
                />
                {formData.username.length >= 3 && (
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <span className="text-lg">{getUsernameStatusIcon()}</span>
                  </div>
                )}
              </div>
              {formData.username.length >= 3 && usernameCheck.message && (
                <p className={`mt-1 text-xs ${getUsernameStatusColor()}`}>
                  {usernameCheck.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-gray-800/50 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="tu@email.com"
                value={formData.email}
                onChange={handleChange}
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
                minLength={6}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-gray-800/50 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Mínimo 6 caracteres"
                value={formData.password}
                onChange={handleChange}
              />
              {formData.password && (
                <div className="mt-1 text-xs text-gray-400">
                  Seguridad: {formData.password.length >= 8 ? 
                    (formData.password.length >= 12 ? 'Fuerte' : 'Media') : 'Débil'
                  }
                </div>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300">
                Confirmar Contraseña
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-600 placeholder-gray-500 text-white bg-gray-800/50 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                placeholder="Repite tu contraseña"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <p className="mt-1 text-xs text-red-400">
                  Las contraseñas no coinciden
                </p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={loading || usernameCheck.checking || usernameCheck.available === false}
                className="wow-btn-primary w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="small" text="" />
                    <span className="ml-2">Creando cuenta...</span>
                  </>
                ) : (
                  'Crear Cuenta'
                )}
              </button>
            </div>

            <div className="text-xs text-gray-500 text-center">
              Al crear una cuenta, aceptas nuestros términos de servicio y política de privacidad.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;