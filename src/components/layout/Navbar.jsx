// src/components/layout/Navbar.jsx
import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { ROUTES } from '../../utils/constants';
import ArmorySearch from '../armory/ArmorySearch';
import authService from '../../services/authService';
import { storeService } from '../../services/storeService';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userBalance, setUserBalance] = useState({ coins: 0, points: 0 });
  const [balanceLoading, setBalanceLoading] = useState(false);
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Cargar balance del usuario cuando se autentique
  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserBalance();
    } else {
      setUserBalance({ coins: 0, points: 0 });
    }
  }, [isAuthenticated, user]);

  const loadUserBalance = async () => {
    try {
      setBalanceLoading(true);
      const response = await storeService.getUserBalance();
      setUserBalance(response.balance || { coins: 0, points: 0 });
    } catch (error) {
      console.error('Error loading user balance:', error);
      setUserBalance({ coins: 0, points: 0 });
    } finally {
      setBalanceLoading(false);
    }
  };

  const handleLogout = async () => {
    setUserBalance({ coins: 0, points: 0 });
    await logout();
    navigate(ROUTES.HOME);
  };

  const isActive = (path) => location.pathname === path;

  // Verificar si el usuario es admin
  const isAdmin = () => {
    if (!isAuthenticated || !user) return false;
    const hasAdminAccess = user.hasAdminAccess || authService.hasAdminAccess();
    const userGMLevel = user.gmlevel || authService.getUserGMLevel();
    return hasAdminAccess || userGMLevel >= 3;
  };

  const navItems = [
    { name: 'Inicio', path: ROUTES.HOME },
    { name: 'Rankings', path: ROUTES.RANKINGS },
    { name: 'Guilds', path: ROUTES.GUILDS },
    { name: 'Tienda', path: ROUTES.STORE, requireAuth: true },
  ];

  // Agregar menú de admin si es administrador
  if (isAdmin()) {
    navItems.push({ 
      name: 'Admin', 
      path: ROUTES.ADMIN || '/admin',
      icon: '⚙️'
    });
  }

  // Componente para mostrar el balance
  const UserBalanceDisplay = ({ className = "" }) => {
    if (!isAuthenticated || balanceLoading) {
      return null;
    }

    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <div className="flex items-center space-x-2 px-2 py-1 bg-purple-900/20 rounded-lg border border-purple-500/30">
          <span className="text-sm">💎</span>
          <span className="text-purple-400 font-medium text-sm">
            {userBalance.points.toLocaleString()}
          </span>
        </div>
      </div>
    );
  };

  return (
    <nav className="bg-black/50 backdrop-blur-lg border-b border-blue-500/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={ROUTES.HOME} className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">W</span>
            </div>
            <span className="text-white font-bold text-xl">WoW Server</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:block">
            <div className="flex items-center space-x-4">
              {/* Navigation Items */}
              <div className="flex items-baseline space-x-4">
                {navItems.map((item) => {
                  // Ocultar items que requieren auth si no está autenticado
                  if (item.requireAuth && !isAuthenticated) return null;
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        isActive(item.path) || (item.name === 'Armory' && location.pathname.startsWith('/armory'))
                          ? 'text-blue-400 bg-blue-900/30'
                          : item.name === 'Admin'
                          ? 'text-yellow-400 hover:text-yellow-300 hover:bg-yellow-900/20'
                          : item.name === 'Tienda'
                          ? 'text-green-400 hover:text-green-300 hover:bg-green-900/20'
                          : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                      }`}
                    >
                      {item.icon && <span>{item.icon}</span>}
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
              
              {/* Armory Search - Solo visible en desktop */}
              <div className="ml-6">
                <ArmorySearch className="w-72" />
              </div>
            </div>
          </div>

          {/* Medium screens - Sin búsqueda */}
          <div className="hidden md:block lg:hidden">
            <div className="ml-10 flex items-baseline space-x-4">
              {navItems.map((item) => {
                // Ocultar items que requieren auth si no está autenticado
                if (item.requireAuth && !isAuthenticated) return null;
                
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive(item.path) || (item.name === 'Armory' && location.pathname.startsWith('/armory'))
                        ? 'text-blue-400 bg-blue-900/30'
                        : item.name === 'Admin'
                        ? 'text-yellow-400 hover:text-yellow-300 hover:bg-yellow-900/20'
                        : item.name === 'Tienda'
                        ? 'text-green-400 hover:text-green-300 hover:bg-green-900/20'
                        : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                    }`}
                  >
                    {item.icon && <span className="text-xs">{item.icon}</span>}
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* User Menu */}
          <div className="hidden md:block">
            <div className="ml-4 flex items-center md:ml-6">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  {/* Balance del usuario */}
                  <UserBalanceDisplay />
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-300">Hola, {user?.username}</span>
                    {isAdmin() && (
                      <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full border border-yellow-500/30">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <Link
                    to={ROUTES.ACCOUNT}
                    className="wow-btn-secondary px-3 py-1 text-sm"
                  >
                    Cuenta
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="wow-btn-danger px-3 py-1 text-sm"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    to={ROUTES.LOGIN}
                    className="wow-btn-secondary px-4 py-2"
                  >
                    Iniciar Sesión
                  </Link>
                  <Link
                    to={ROUTES.REGISTER}
                    className="wow-btn-primary px-4 py-2"
                  >
                    Registro
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <svg
                className={`${isOpen ? 'hidden' : 'block'} h-6 w-6`}
                stroke="currentColor"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <svg
                className={`${isOpen ? 'block' : 'hidden'} h-6 w-6`}
                stroke="currentColor"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden ${isOpen ? 'block' : 'hidden'}`}>
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-black/80">
          {/* Mobile Armory Search - Primera en la lista móvil */}
          <div className="px-3 py-2">
            <ArmorySearch className="w-full" />
          </div>
          
          {/* Balance del usuario en móvil */}
          {isAuthenticated && (
            <div className="px-3 py-2 border-t border-gray-700">
              <div className="text-xs text-gray-400 mb-2">Tu Balance:</div>
              <UserBalanceDisplay className="justify-start" />
            </div>
          )}
          
          {/* Separador */}
          <div className="border-t border-gray-700 pt-2">
            {navItems.map((item) => {
              // Ocultar items que requieren auth si no está autenticado
              if (item.requireAuth && !isAuthenticated) return null;
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium ${
                    isActive(item.path) || (item.name === 'Armory' && location.pathname.startsWith('/armory'))
                      ? 'text-blue-400 bg-blue-900/30'
                      : item.name === 'Admin'
                      ? 'text-yellow-400 hover:text-yellow-300 hover:bg-yellow-900/20'
                      : item.name === 'Tienda'
                      ? 'text-green-400 hover:text-green-300 hover:bg-green-900/20'
                      : 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  {item.icon && <span>{item.icon}</span>}
                  <span>{item.name}</span>
                  {item.name === 'Admin' && (
                    <span className="text-xs px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded-full border border-yellow-500/30 ml-auto">
                      ADMIN
                    </span>
                  )}
                  {item.name === 'Tienda' && (
                    <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full border border-green-500/30 ml-auto">
                      SHOP
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
          
          {/* Mobile Auth Menu */}
          <div className="pt-4 pb-3 border-t border-gray-700">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="px-3 text-gray-300 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">
                        {user?.username?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span>Hola, {user?.username}</span>
                  </div>
                  {isAdmin() && (
                    <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full border border-yellow-500/30">
                      ADMIN
                    </span>
                  )}
                </div>
                
                <Link
                  to={ROUTES.PROFILE}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white rounded-md hover:bg-gray-700/50"
                  onClick={() => setIsOpen(false)}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Mi Perfil</span>
                </Link>
                
                <Link
                  to={ROUTES.ACCOUNT}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white rounded-md hover:bg-gray-700/50"
                  onClick={() => setIsOpen(false)}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Configuración</span>
                </Link>

                {/* Enlace directo a la tienda en el menú móvil */}
                <Link
                  to={ROUTES.STORE || '/store'}
                  className="flex items-center space-x-2 px-3 py-2 text-green-400 hover:text-green-300 rounded-md hover:bg-green-900/20"
                  onClick={() => setIsOpen(false)}
                >
                  <span>Tienda Virtual</span>
                  <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full border border-green-500/30 ml-auto">
                    SHOP
                  </span>
                </Link>

                {/* Admin Panel Link - Solo en móvil si es admin */}
                {isAdmin() && (
                  <Link
                    to={ROUTES.ADMIN || '/admin'}
                    className="flex items-center space-x-2 px-3 py-2 text-yellow-400 hover:text-yellow-300 rounded-md hover:bg-yellow-900/20"
                    onClick={() => setIsOpen(false)}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Panel Admin</span>
                    <span className="text-xs px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded-full border border-yellow-500/30 ml-auto">
                      ADMIN
                    </span>
                  </Link>
                )}
                
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="flex items-center space-x-2 w-full text-left px-3 py-2 text-red-400 hover:text-red-300 rounded-md hover:bg-red-900/20"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <Link
                  to={ROUTES.LOGIN}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white rounded-md hover:bg-gray-700/50"
                  onClick={() => setIsOpen(false)}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  <span>Iniciar Sesión</span>
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  className="flex items-center space-x-2 px-3 py-2 text-blue-400 hover:text-blue-300 rounded-md hover:bg-blue-900/20"
                  onClick={() => setIsOpen(false)}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  <span>Crear Cuenta</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;