// src/context/AuthContext.js
import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import authService from '../services/authService';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Referencias para evitar llamadas duplicadas
  const isCheckingAuth = useRef(false);
  const lastProfileRefresh = useRef(0);
  const refreshCooldown = 3000; // 3 segundos para refrescos automáticos del contexto

  useEffect(() => {
  const initializeAuth = async () => {
    if (!isCheckingAuth.current) {
      await checkAuth();
      // Después de verificar auth, cargar datos del perfil
      if (isAuthenticated) {
        await refreshProfile({ silent: true, reason: 'initial_load' });
      }
    }
  };
  initializeAuth();
}, []);

  const checkAuth = async () => {
    if (isCheckingAuth.current) {
      console.log('Auth check already in progress, skipping...');
      return;
    }

    try {
      isCheckingAuth.current = true;
      setLoading(true);
      
      const localUser = authService.getUserFromStorage();
      const localToken = authService.getTokenFromStorage();
      
      if (!localToken || !localUser) {
        console.log('No local auth data found');
        clearAuthData();
        return;
      }

      try {
        const payload = JSON.parse(atob(localToken.split('.')[1]));
        const isExpired = Date.now() >= payload.exp * 1000;
        
        if (isExpired) {
          console.log('Token expired locally');
          clearAuthData();
          return;
        }
      } catch (tokenError) {
        console.log('Invalid token format');
        clearAuthData();
        return;
      }

      console.log('Using cached user data for initial auth');
      setUser(localUser);
      setIsAuthenticated(true);
      
    } catch (error) {
      console.error('Error checking auth:', error);
      clearAuthData();
    } finally {
      setLoading(false);
      isCheckingAuth.current = false;
    }
  };

  const login = async (username, password) => {
    try {
      setLoading(true);
      
      const response = await authService.login(username, password);
      
      if (response.success && response.data) {
        const { user: userData } = response.data;
        
        setUser(userData);
        setIsAuthenticated(true);
        lastProfileRefresh.current = Date.now();
        
        return { success: true, message: response.message || 'Login exitoso' };
      } else {
        throw new Error(response.message || 'Error en el login');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      
      const response = await authService.register(userData);
      
      if (response.success) {
        return { success: true, message: response.message || 'Registro exitoso' };
      } else {
        throw new Error(response.message || 'Error en el registro');
      }
    } catch (error) {
      console.error('Register error:', error);
      throw new Error(error.message || 'Error al registrar usuario');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      
      await authService.logout();
      clearAuthData();
      
      return { success: true, message: 'Sesión cerrada exitosamente' };
    } catch (error) {
      console.error('Logout error:', error);
      clearAuthData();
      return { success: true, message: 'Sesión cerrada localmente' };
    } finally {
      setLoading(false);
    }
  };

  // FUNCIÓN PRINCIPAL DE REFRESH - COMPLETAMENTE CORREGIDA
  const refreshProfile = async (options = {}) => {
    const { 
      force = false, 
      reason = 'unknown',
      skipCooldown = false 
    } = typeof options === 'boolean' ? { force: options } : options;
    
    const now = Date.now();
    const timeSinceLastRefresh = now - lastProfileRefresh.current;
    
    console.log(`refreshProfile called: force=${force}, reason=${reason}, timeSinceLastRefresh=${timeSinceLastRefresh}`);

    // Solo aplicar cooldown a refrescos automáticos (no forzados ni con skipCooldown)
    if (!force && !skipCooldown && timeSinceLastRefresh < refreshCooldown) {
      const remainingTime = Math.ceil((refreshCooldown - timeSinceLastRefresh) / 1000);
      console.log(`Context refresh on cooldown. Remaining: ${remainingTime}s`);
      return { 
        success: true, 
        data: user, 
        fromCache: true,
        message: `Datos en caché (cooldown: ${remainingTime}s)`,
        cooldownActive: true
      };
    }

    try {
      console.log(`=== CONTEXT CALLING AUTH SERVICE (force: ${force}, reason: ${reason}) ===`);
      setLoading(true);
      
      // Llamar al servicio con las opciones correctas
      const response = await authService.getProfile({ 
        useCache: !force, 
        force: force,
        reason: reason
      });
      
      console.log('AuthService response received:', {
        success: response.success,
        fromCache: response.fromCache,
        dataPresent: !!response.data,
        charactersCount: response.data?.characters?.length || 0
      });
      
      if (response.success && response.data) {
        const freshData = response.data;
        
        console.log('Updating context state with fresh data:', {
          charactersCount: freshData.characters?.length || 0,
          statsPresent: !!freshData.stats,
          fromCache: response.fromCache
        });
        
        // Actualizar usuario con datos frescos del servidor
        setUser(freshData);
        
        // Solo actualizar timestamp si vienen datos reales del servidor
        if (!response.fromCache) {
          lastProfileRefresh.current = now;
          console.log('Updated lastProfileRefresh timestamp');
        }
        
        return { 
          success: true, 
          data: freshData,
          fromCache: response.fromCache,
          message: response.fromCache ? 'Datos desde caché del servicio' : 'Datos actualizados desde servidor'
        };
      } else {
        console.error('AuthService returned error:', response);
        throw new Error(response.message || 'Error al actualizar perfil');
      }
    } catch (error) {
      console.error('=== CONTEXT REFRESH FAILED ===', error);
      
      // Si es un refresh forzado y falla, propagar el error
      if (force) {
        console.error('Forced context refresh failed, throwing error');
        throw new Error(error.message || 'Error al obtener datos actualizados del servidor');
      }
      
      // Para refrescos automáticos, usar datos existentes como fallback
      console.log('Automatic context refresh failed, using existing data');
      return { 
        success: true, 
        data: user, 
        fromCache: true,
        message: 'Error en actualización - usando datos existentes',
        error: error.message
      };
    } finally {
      setLoading(false);
    }
  };

  // MÉTODOS ESPECÍFICOS PARA OPERACIONES CRÍTICAS

  // Refresh después de crear personaje
  const refreshAfterCharacterCreate = async () => {
    console.log('=== REFRESH AFTER CHARACTER CREATE ===');
    
    // Invalidar caché del servicio
    authService.invalidateAfterCharacterCreate();
    
    // Hacer refresh forzado
    try {
      const result = await refreshProfile({ 
        force: true, 
        reason: 'character_created',
        skipCooldown: true 
      });
      
      console.log('Character create refresh result:', result);
      return result;
    } catch (error) {
      console.error('Error refreshing after character create:', error);
      throw error;
    }
  };

  // Refresh después de eliminar personaje
  const refreshAfterCharacterDelete = async () => {
    console.log('=== REFRESH AFTER CHARACTER DELETE ===');
    
    // Invalidar caché del servicio
    authService.invalidateAfterCharacterDelete();
    
    // Hacer refresh forzado
    try {
      const result = await refreshProfile({ 
        force: true, 
        reason: 'character_deleted',
        skipCooldown: true 
      });
      
      console.log('Character delete refresh result:', result);
      return result;
    } catch (error) {
      console.error('Error refreshing after character delete:', error);
      throw error;
    }
  };

  const changePassword = async (currentPassword, newPassword, confirmNewPassword) => {
    try {
      setLoading(true);
      
      const response = await authService.changePassword(currentPassword, newPassword, confirmNewPassword);
      
      if (response.success) {
        return { success: true, message: response.message || 'Contraseña cambiada exitosamente' };
      } else {
        throw new Error(response.message || 'Error al cambiar contraseña');
      }
    } catch (error) {
      console.error('Change password error:', error);
      throw new Error(error.message || 'Error al cambiar contraseña');
    } finally {
      setLoading(false);
    }
  };

  const clearAuthData = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setIsAuthenticated(false);
    lastProfileRefresh.current = 0;
    authService.clearCache(); // También limpiar caché del servicio
  };

  const refreshAuth = async () => {
    if (!isCheckingAuth.current) {
      await checkAuth();
    }
  };

  // FUNCIONES PARA OBTENER DATOS ESPECÍFICOS (mejoradas)
  const getUserStats = () => {
    if (!user || !user.stats) {
      return {
        character_count: 0,
        highest_level: 0,
        total_played_time: 0,
        average_level: 0,
        online_count: 0
      };
    }
    return { ...user.stats }; // Retornar copia para evitar mutaciones
  };

  const getUserCharacters = () => {
    const characters = user?.characters || [];
    return [...characters]; // Retornar copia para evitar mutaciones
  };

  // FUNCIONES PARA FORZAR REFRESH DE DATOS ESPECÍFICOS (mejoradas)
  const getFreshUserStats = async (force = false) => {
    try {
      console.log(`Getting fresh user stats (force: ${force})`);
      
      // Si no es forzado y tenemos datos recientes, usarlos
      if (!force && !canRefreshProfile()) {
        console.log('Using cached stats');
        return getUserStats();
      }

      // Hacer refresh del perfil completo
      const profileResult = await refreshProfile({ 
        force: force,
        reason: 'get_fresh_stats' 
      });
      
      if (profileResult.success && profileResult.data) {
        console.log('Got fresh stats from profile refresh');
        return profileResult.data.stats || getUserStats();
      }
      
      // Fallback a datos existentes
      return getUserStats();
    } catch (error) {
      console.error('Error getting fresh stats:', error);
      return getUserStats();
    }
  };

  const getFreshUserCharacters = async (force = false) => {
    try {
      console.log(`Getting fresh user characters (force: ${force})`);
      
      // Si no es forzado y tenemos datos recientes, usarlos
      if (!force && !canRefreshProfile()) {
        console.log('Using cached characters');
        return getUserCharacters();
      }

      // Hacer refresh del perfil completo
      const profileResult = await refreshProfile({ 
        force: force,
        reason: 'get_fresh_characters' 
      });
      
      if (profileResult.success && profileResult.data) {
        console.log('Got fresh characters from profile refresh');
        return profileResult.data.characters || getUserCharacters();
      }
      
      // Fallback a datos existentes
      return getUserCharacters();
    } catch (error) {
      console.error('Error getting fresh characters:', error);
      return getUserCharacters();
    }
  };

  const formatPlayTime = (seconds) => {
    if (!seconds || seconds <= 0) return '0m';
    
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    let formatted = '';
    if (days > 0) formatted += `${days}d `;
    if (hours > 0) formatted += `${hours}h `;
    if (minutes > 0) formatted += `${minutes}m`;
    
    return formatted.trim() || '1m';
  };

  // Función para verificar si podemos hacer refresh (solo para automáticos)
  const canRefreshProfile = () => {
    const now = Date.now();
    const timeSinceLastRefresh = now - lastProfileRefresh.current;
    return timeSinceLastRefresh >= refreshCooldown;
  };

  // Función para invalidar manualmente el cache
  const invalidateCache = (reason = 'manual') => {
    console.log(`Manual cache invalidation: ${reason}`);
    authService.invalidateCache(reason);
    lastProfileRefresh.current = 0;
  };

  // Función para obtener estado del caché
  const getCacheStatus = () => {
    const serviceStatus = authService.getCacheStatus();
    return {
      ...serviceStatus,
      contextLastRefresh: lastProfileRefresh.current,
      contextCanRefresh: canRefreshProfile(),
      contextCooldownRemaining: Math.max(0, refreshCooldown - (Date.now() - lastProfileRefresh.current))
    };
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    register,
    changePassword,
    checkAuth,
    refreshAuth,
    refreshProfile,
    refreshAfterCharacterCreate,  
    refreshAfterCharacterDelete, 
    clearAuthData,
    getUserStats,
    getUserCharacters,
    getFreshUserStats,     
    getFreshUserCharacters, 
    formatPlayTime,
    canRefreshProfile,
    invalidateCache,    
    getCacheStatus      
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};