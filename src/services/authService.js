// src/services/authService.js
import { apiRequest, API_ENDPOINTS } from '../config/api';

class AuthService {
  constructor() {
    this.profileCache = null;
    this.cacheExpiry = 0;
    this.cacheDuration = 30000; // 30 segundos de caché
    this.lastRequestTime = 0;
    this.requestCooldown = 2000; // 2 segundos entre peticiones automáticas
  }

  async login(username, password) {
    try {
      const response = await apiRequest.post(API_ENDPOINTS.AUTH.LOGIN, {
        username,
        password
      });

      if (response.data.success) {
        const { token, user } = response.data.data;
        
        // Guardar token y datos de usuario
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        // Actualizar caché
        this.profileCache = user;
        this.cacheExpiry = Date.now() + this.cacheDuration;
        this.lastRequestTime = Date.now();
        
        // Log de acceso administrativo si aplica
        if (user.hasAdminAccess) {
          console.log(`Admin login detected: ${user.username} (GM Level: ${user.gmlevel})`);
        } else if (user.hasModeratorAccess) {
          console.log(`Moderator login detected: ${user.username} (GM Level: ${user.gmlevel})`);
        }
        
        return response.data;
      }
      
      throw new Error(response.data.message || 'Login failed');
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Login service error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  async register(userData) {
    try {
      const response = await apiRequest.post(API_ENDPOINTS.AUTH.REGISTER, userData);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Register service error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  // MÉTODO PRINCIPAL - control de force y cache
  async getProfile(options = {}) {
    const { 
      useCache = true, 
      force = false, 
      reason = 'unknown' 
    } = typeof options === 'boolean' ? { useCache: options } : options;

    const now = Date.now();
    
    console.log(`getProfile called: useCache=${useCache}, force=${force}, reason=${reason}`);

    // Si es forzado, invalidar caché inmediatamente
    if (force) {
      console.log('Force requested - invalidating cache');
      this.clearCache();
    }

    // Si usamos caché y está disponible y no ha expirado
    if (useCache && this.profileCache && now < this.cacheExpiry && !force) {
      console.log('Using cached profile data');
      return {
        success: true,
        data: this.profileCache,
        fromCache: true
      };
    }

    // Control de rate limiting solo para peticiones automáticas (no forzadas)
    if (!force) {
      const timeSinceLastRequest = now - this.lastRequestTime;
      if (timeSinceLastRequest < this.requestCooldown) {
        console.log(`Rate limiting automatic request (${timeSinceLastRequest}ms < ${this.requestCooldown}ms)`);
        
        // Si tenemos caché válido, usarlo
        if (this.profileCache) {
          return {
            success: true,
            data: this.profileCache,
            fromCache: true,
            rateLimited: true
          };
        }
      }
    }

    try {
      console.log(`Making server request (force: ${force}, reason: ${reason})`);
      this.lastRequestTime = now;
      
      const response = await apiRequest.get(API_ENDPOINTS.AUTH.PROFILE);
      
      if (response.data.success) {
        const userData = response.data.data;
        
        console.log('Server response received successfully:', {
          charactersCount: userData.characters?.length || 0,
          statsPresent: !!userData.stats,
          gmLevel: userData.gmlevel || 0,
          role: userData.role || 'player',
          hasAdminAccess: userData.hasAdminAccess || false,
          fromServer: true
        });
        
        // Actualizar datos en localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Actualizar caché con datos frescos
        this.profileCache = userData;
        this.cacheExpiry = now + this.cacheDuration;
        
        return {
          success: true,
          data: userData,
          fromCache: false
        };
      }
      
      throw new Error(response.data.message || 'Failed to get profile');
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Get profile service error:', errorMessage);
      
      // Si es un error 429 y tenemos datos en caché, usarlos SOLO si no es forzado
      if ((errorMessage.includes('429') || errorMessage.includes('Too Many Requests')) && !force) {
        const cachedUser = this.getUserFromStorage();
        if (cachedUser || this.profileCache) {
          console.log('Rate limited, using cached/stored user data');
          return {
            success: true,
            data: cachedUser || this.profileCache,
            fromCache: true,
            rateLimited: true
          };
        }
      }
      
      throw new Error(errorMessage);
    }
  }

  async verifyToken() {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('No token found');
      }

      // Verificar si el token ha expirado localmente antes de hacer la llamada
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const isExpired = Date.now() >= payload.exp * 1000;
        
        if (isExpired) {
          throw new Error('Token expired');
        }
      } catch (tokenError) {
        throw new Error('Invalid token format');
      }

      // Usar datos en caché si están disponibles para verificación rápida
      if (this.profileCache && Date.now() < this.cacheExpiry) {
        console.log('Using cached data for token verification');
        return {
          success: true,
          data: this.profileCache,
          fromCache: true
        };
      }

      // Hacer llamada al servidor para verificación inicial
      const response = await this.getProfile({ 
        useCache: false, 
        force: false,
        reason: 'token_verification' 
      });
      
      return response;
    } catch (error) {
      // Si falla la verificación, limpiar datos
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.clearCache();
      throw error;
    }
  }

  async changePassword(currentPassword, newPassword, confirmNewPassword) {
    try {
      const response = await apiRequest.put(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
        currentPassword,
        newPassword,
        confirmNewPassword
      });
      
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Change password service error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  async checkUsernameAvailability(username) {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.AUTH.CHECK_USERNAME(username));
      return response.data;
    } catch (error) {
      console.error('Check username service error:', error);
      return { success: false, available: false, reason: 'Error checking username' };
    }
  }

  async checkEmailAvailability(email) {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.AUTH.CHECK_EMAIL(email));
      return response.data;
    } catch (error) {
      console.error('Check email service error:', error);
      return { success: false, available: false, reason: 'Error checking email' };
    }
  }

  async logout() {
    try {
      await apiRequest.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      console.warn('Logout service error:', error.message);
      // Continuar con logout local incluso si falla el servidor
    } finally {
      // Limpiar datos locales
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      this.clearCache();
    }
  }

  // Invalidar caché después de crear personaje
  invalidateAfterCharacterCreate() {
    console.log('Invalidating cache after character creation');
    this.clearCache();
    this.lastRequestTime = 0; // Resetear cooldown para permitir refresh inmediato
  }

  // Invalidar caché después de eliminar personaje
  invalidateAfterCharacterDelete() {
    console.log('Invalidating cache after character deletion');
    this.clearCache();
    this.lastRequestTime = 0; // Resetear cooldown para permitir refresh inmediato
  }

  // Invalidar caché manualmente
  invalidateCache(reason = 'manual') {
    console.log(`Cache invalidated: ${reason}`);
    this.clearCache();
  }

  // Método para refrescar datos
  async refreshUserData(force = false) {
    try {
      return await this.getProfile({ 
        useCache: !force, 
        force: force,
        reason: force ? 'forced_refresh' : 'regular_refresh'
      });
    } catch (error) {
      console.error('Refresh user data error:', error);
      throw error;
    }
  }

  // Obtener datos desde localStorage
  getUserFromStorage() {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user from storage:', error);
      return null;
    }
  }

  getTokenFromStorage() {
    return localStorage.getItem('token');
  }

  // Verificar si está autenticado localmente
  isAuthenticated() {
    const token = this.getTokenFromStorage();
    const user = this.getUserFromStorage();
    return !!(token && user);
  }

  // Verificar si el usuario actual tiene permisos de administrador
  hasAdminAccess() {
    const user = this.getUserFromStorage() || this.profileCache;
    return user ? (user.hasAdminAccess || false) : false;
  }

  // Verificar si el usuario actual tiene permisos de moderador
  hasModeratorAccess() {
    const user = this.getUserFromStorage() || this.profileCache;
    return user ? (user.hasModeratorAccess || false) : false;
  }

  // Obtener nivel GM del usuario actual
  getUserGMLevel() {
    const user = this.getUserFromStorage() || this.profileCache;
    return user ? (user.gmlevel || 0) : 0;
  }

  // Obtener rol web del usuario actual
  getUserRole() {
    const user = this.getUserFromStorage() || this.profileCache;
    return user ? (user.role || 'player') : 'player';
  }

  // Verificar si el usuario puede acceder a una funcionalidad específica
  canAccess(requiredRole) {
    const user = this.getUserFromStorage() || this.profileCache;
    if (!user) return false;

    const userGMLevel = user.gmlevel || 0;
    const userRole = user.role || 'player';

    switch (requiredRole) {
      case 'admin':
        return user.hasAdminAccess || false;
      case 'moderator':
        return user.hasModeratorAccess || false;
      case 'gm':
        return userGMLevel >= 2;
      case 'developer':
        return userGMLevel >= 4;
      case 'player':
        return true; // Todos los usuarios autenticados son al menos players
      default:
        return userRole === requiredRole;
    }
  }

  // Obtener información completa de permisos
  getPermissionsInfo() {
    const user = this.getUserFromStorage() || this.profileCache;
    if (!user) {
      return {
        gmLevel: 0,
        role: 'guest',
        hasAdminAccess: false,
        hasModeratorAccess: false,
        canAccessAdmin: false,
        canAccessModerator: false
      };
    }

    return {
      gmLevel: user.gmlevel || 0,
      role: user.role || 'player',
      hasAdminAccess: user.hasAdminAccess || false,
      hasModeratorAccess: user.hasModeratorAccess || false,
      canAccessAdmin: user.hasAdminAccess || false,
      canAccessModerator: user.hasModeratorAccess || false
    };
  }

  // Verificar si el token JWT está válido localmente
  isTokenValid() {
    const token = this.getTokenFromStorage();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = Date.now() >= payload.exp * 1000;
      return !isExpired;
    } catch (error) {
      console.error('Error parsing token:', error);
      return false;
    }
  }

  // Obtener información del token (sin verificar con servidor)
  getTokenInfo() {
    const token = this.getTokenFromStorage();
    if (!token) return null;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        userId: payload.userId,
        username: payload.username,
        email: payload.email,
        gmLevel: payload.gmLevel || 0,
        role: payload.role || 'player',
        hasAdminAccess: payload.hasAdminAccess || false,
        hasModeratorAccess: payload.hasModeratorAccess || false,
        exp: payload.exp,
        iat: payload.iat,
        isExpired: Date.now() >= payload.exp * 1000
      };
    } catch (error) {
      console.error('Error parsing token:', error);
      return null;
    }
  }

  // Formatear tiempo de juego
  formatPlayTime(seconds) {
    if (!seconds || seconds <= 0) return '0m';
    
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    let formatted = '';
    if (days > 0) formatted += `${days}d `;
    if (hours > 0) formatted += `${hours}h `;
    if (minutes > 0) formatted += `${minutes}m`;
    
    return formatted.trim() || '1m';
  }

  // Limpiar caché
  clearCache() {
    this.profileCache = null;
    this.cacheExpiry = 0;
  }

  // Verificar si el caché es válido
  isCacheValid() {
    return this.profileCache && Date.now() < this.cacheExpiry;
  }

  // Obtener tiempo restante de caché en segundos
  getCacheTimeRemaining() {
    if (!this.isCacheValid()) return 0;
    return Math.ceil((this.cacheExpiry - Date.now()) / 1000);
  }

  // Método para verificar si podemos hacer una nueva petición
  canMakeRequest() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequestTime;
    return timeSinceLastRequest >= this.requestCooldown || !this.isCacheValid();
  }

  // Método para obtener estado completo del caché y permisos
  getCacheStatus() {
    const now = Date.now();
    const permissions = this.getPermissionsInfo();
    const tokenInfo = this.getTokenInfo();
    
    return {
      // Estado del caché
      hasCache: !!this.profileCache,
      isValid: this.isCacheValid(),
      timeRemaining: this.getCacheTimeRemaining(),
      lastRequestTime: this.lastRequestTime,
      canMakeRequest: this.canMakeRequest(),
      timeSinceLastRequest: now - this.lastRequestTime,
      
      // Información de permisos
      userPermissions: permissions,
      
      // Información del token
      tokenInfo: tokenInfo,
      
      // Estado de autenticación
      isAuthenticated: this.isAuthenticated(),
      hasValidToken: this.isTokenValid()
    };
  }

  // Método de debugging para desarrolladores
  debug() {
    const status = this.getCacheStatus();
    console.group('AuthService Debug Info');
    console.log('Authentication Status:', status.isAuthenticated);
    console.log('Token Valid:', status.hasValidToken);
    console.log('User Permissions:', status.userPermissions);
    console.log('Cache Status:', {
      hasCache: status.hasCache,
      isValid: status.isValid,
      timeRemaining: status.timeRemaining + 's'
    });
    console.log('Token Info:', status.tokenInfo);
    console.groupEnd();
    return status;
  }
}

export default new AuthService();