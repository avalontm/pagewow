// src/config/api.js
import axios from 'axios';

// Variable para almacenar la configuración cargada
let serverConfig = null;
let configPromise = null;

// Función para cargar la configuración del servidor
const loadServerConfig = async () => {
  if (configPromise) {
    return configPromise;
  }

  configPromise = (async () => {
    try {
      console.log('🔄 Cargando configuración de API desde /server-config.json...');
      
      const response = await fetch('/server-config.json', {
        cache: 'no-cache',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const config = await response.json();
      serverConfig = config;
      
      console.log('✅ Configuración de API cargada:', config.api.baseUrl);
      return config;
      
    } catch (error) {
      console.error('❌ Error cargando configuración, usando fallback:', error);
      
      // Configuración fallback en caso de error
      serverConfig = {
        api: {
          baseUrl: 'http://localhost:3000/api',
          assetsUrl: 'http://localhost:3000/assets'
        }
      };
      
      return serverConfig;
    }
  })();

  return configPromise;
};

// Función para obtener la URL base de la API
const getApiBaseUrl = async () => {
  if (!serverConfig) {
    await loadServerConfig();
  }
  return serverConfig.api.baseUrl;
};

// Función para obtener la URL de assets
const getAssetsUrl = async () => {
  if (!serverConfig) {
    await loadServerConfig();
  }
  return serverConfig.api.assetsUrl;
};

// Crear instancia de axios (se configurará dinámicamente)
export const apiRequest = axios.create({
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Variables para manejar refresh de tokens
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Interceptor para configurar baseURL dinámicamente y agregar token
apiRequest.interceptors.request.use(
  async (config) => {
    // Configurar baseURL dinámicamente si no está configurado
    if (!config.baseURL) {
      config.baseURL = await getApiBaseUrl();
    }

    // Agregar token si existe
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de respuesta optimizado
apiRequest.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Manejar rate limiting (429)
    if (error.response?.status === 429) {
      console.warn('Rate limit hit, request will be rejected');
      return Promise.reject(error);
    }

    // Manejar errores de autenticación (401)
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return apiRequest(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await apiRequest.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN, {
            refreshToken
          });
          
          const { token } = response.data.data;
          localStorage.setItem('token', token);
          processQueue(null, token);
          
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return apiRequest(originalRequest);
        } else {
          throw new Error('No refresh token available');
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        processQueue(refreshError, null);
        
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        
        const currentPath = window.location.pathname;
        if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
          window.location.href = '/login';
        }
      } finally {
        isRefreshing = false;
      }
    }

    // Log del error para debugging
    const errorMessage = error.response?.data?.message || error.message || 'Error de conexión con el servidor';
    console.error('API Error:', {
      status: error.response?.status,
      message: errorMessage,
      url: error.config?.url,
      method: error.config?.method
    });
    
    return Promise.reject(error);
  }
);

// Endpoints de la API - ACTUALIZADO con ADMIN y Armory
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    PROFILE: '/auth/profile',
    LOGOUT: '/auth/logout',
    CHANGE_PASSWORD: '/auth/change-password',
    CHECK_USERNAME: (username) => `/auth/check-username/${username}`,
    CHECK_EMAIL: (email) => `/auth/check-email/${email}`,
    REFRESH_TOKEN: '/auth/refresh-token'
  },
  
  // Endpoints de characters
  CHARACTERS: {
    CREATE: '/characters/create',
    MY_CHARACTERS: '/characters/my-characters',
    DETAILS: (id) => `/characters/${id}`,
    DELETE: (id) => `/characters/${id}`,
    SEARCH: '/characters/search',
    ONLINE: '/characters/online',
    RACES: '/characters/races',
    CLASSES: '/characters/classes',
    CHECK_NAME: (name) => `/characters/check-name/${name}`,
    STATISTICS: '/characters/statistics'
  },
  
  STORE: {
  // Endpoints principales
  ITEMS: '/store/items',
  ITEM_DETAILS: (itemId) => `/store/items/${itemId}`,
  CATEGORIES: '/store/categories',
  FEATURED: '/store/featured',
  
  // Endpoints de usuario
  USER_BALANCE: '/store/balance',
  USER_PURCHASES: '/store/purchases',
  PURCHASE: '/store/purchase',
  
  // Endpoints de disponibilidad y verificación
  ITEM_AVAILABILITY: (itemId) => `/store/items/${itemId}/availability`,
  
  // Endpoints de gestión de compras
  CANCEL_PURCHASE: (purchaseId) => `/store/purchases/${purchaseId}/cancel`,
  MARK_DELIVERED: (purchaseId) => `/store/purchases/${purchaseId}/deliver`,
  PENDING_DELIVERIES: '/store/deliveries/pending',
  
  // Endpoints administrativos
  STATISTICS: '/store/statistics',
  },
  // *** ENDPOINTS DE ADMINISTRACIÓN ***
  ADMIN: {
    STARTER_PACK: {
      GET_CONFIG: '/admin/starterpack/config',
      UPDATE_CONFIG: '/admin/starterpack/config',
      PREVIEW: '/admin/starterpack/preview',
      APPLY_TO_CHARACTER: '/admin/starterpack/apply'
    },
    EQUIPMENTS: {
      LIST: '/admin/starterpack/equipments',
      BY_RACE_CLASS: (raceId, classId) => `/admin/starterpack/equipments/${raceId}/${classId}`,
      SAVE: '/admin/starterpack/equipments',  
      DELETE: (raceId, classId) => `/admin/starterpack/equipments/${raceId}/${classId}`,
      DUPLICATE: '/admin/starterpack/equipments/duplicate',
      BULK_CREATE: '/admin/starterpack/equipments/bulk-create',
      EXPORT: '/admin/starterpack/equipments/export',
      STATS: '/admin/starterpack/stats'
    },
    USERS: {
      LIST: '/admin/users',
      GET: (id) => `/admin/users/${id}`,
      UPDATE_GM_LEVEL: (id) => `/admin/users/${id}/gmlevel`,
      DELETE: (id) => `/admin/users/${id}`
    },
    SERVER: {
      STATUS: '/admin/status',
      DASHBOARD: '/admin/dashboard',
      ANNOUNCE: '/admin/announce'
    }
  },
  
  // *** ENDPOINTS DE ARMORY ***
  ARMORY: {
    // Endpoint principal del armory
    CHARACTER: (characterName, realm) => `/armory/${realm}/${characterName}`,
    
    // Endpoints específicos por sección
    EQUIPMENT: (characterName, realm) => `/armory/${realm}/${characterName}/equipment`,
    STATS: (characterName, realm) => `/armory/${realm}/${characterName}/stats`,
    ACHIEVEMENTS: (characterName, realm) => `/armory/${realm}/${characterName}/achievements`,
    PVP: (characterName, realm) => `/armory/${realm}/${characterName}/pvp`,
    
    // Endpoints de modelo 3D y avatar
    MODEL: (characterName, realm) => `/armory/${realm}/${characterName}/model`,
    AVATAR: (characterName, realm) => `/armory/${realm}/${characterName}/avatar`,
    
    // Endpoint para buscar personajes por armory
    SEARCH: '/armory/search',
    
    // Endpoint para obtener items específicos
    ITEM: (itemId) => `/armory/items/${itemId}`,
    
    // Endpoint para comparar personajes
    COMPARE: '/armory/compare'
  },
  
  // Endpoints de rankings
  RANKINGS: {
    CHARACTERS: '/rankings/characters',
    GUILDS: '/rankings/guilds'
  },
  
  // Endpoints de guilds
  GUILDS: {
    TOP: '/guilds/top',
    DETAILS: (id) => `/guilds/${id}`,
    SEARCH: '/guilds/search',
    RANKING: '/guilds/ranking',
    MEMBERS: (id) => `/guilds/${id}/members`
  },
  
  // Endpoints del servidor
  SERVER: {
    STATUS: '/server/status',
    STATISTICS: '/server/stats',
    ONLINE_PLAYERS: '/server/online',
    UPTIME: '/server/uptime',
    HEALTH: '/server/health'
  },
  
  // Endpoints de cuenta
  ACCOUNT: {
    INFO: '/account/info',
    UPDATE: '/account/update',
    DELETE: '/account/delete'
  }
};

// Función auxiliar mejorada para hacer requests
export const apiCall = async (method, url, data = null, options = {}) => {
  try {
    const config = {
      method: method.toLowerCase(),
      url,
      ...options
    };
    
    if (data && ['post', 'put', 'patch'].includes(method.toLowerCase())) {
      config.data = data;
    } else if (data && method.toLowerCase() === 'get') {
      config.params = data;
    }
    
    console.log('Making API call:', {
      method: config.method,
      url: config.url,
      hasData: !!data
    });
    
    const response = await apiRequest(config);
    
    return {
      success: true,
      data: response.data,
      status: response.status
    };
  } catch (error) {
    console.error('API call failed:', {
      method,
      url,
      status: error.response?.status,
      message: error.response?.data?.message || error.message
    });
    
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      status: error.response?.status || 0,
      data: error.response?.data || null
    };
  }
};

// Métodos de conveniencia con logging
export const api = {
  get: (url, params = {}, options = {}) => {
    console.log('GET request:', url, params);
    return apiCall('get', url, params, options);
  },
    
  post: (url, data = {}, options = {}) => {
    console.log('POST request:', url, Object.keys(data));
    return apiCall('post', url, data, options);
  },
    
  put: (url, data = {}, options = {}) => {
    console.log('PUT request:', url, Object.keys(data));
    return apiCall('put', url, data, options);
  },
    
  patch: (url, data = {}, options = {}) => {
    console.log('PATCH request:', url, Object.keys(data));
    return apiCall('patch', url, data, options);
  },
    
  delete: (url, options = {}) => {
    console.log('DELETE request:', url);
    return apiCall('delete', url, null, options);
  }
};

// Utilidades para el manejo de tokens
export const tokenUtils = {
  get: () => localStorage.getItem('token'),
  set: (token) => {
    localStorage.setItem('token', token);
    console.log('Token updated');
  },
  remove: () => {
    localStorage.removeItem('token');
    console.log('Token removed');
  },
  isExpired: (token) => {
    if (!token) return true;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const isExpired = Date.now() >= payload.exp * 1000;
      console.log('Token expiration check:', { isExpired, exp: new Date(payload.exp * 1000) });
      return isExpired;
    } catch (error) {
      console.error('Error checking token expiration:', error);
      return true;
    }
  }
};

// Utilidades para el manejo de usuarios
export const userUtils = {
  get: () => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
      return null;
    }
  },
  set: (user) => {
    localStorage.setItem('user', JSON.stringify(user));
    console.log('User data updated');
  },
  remove: () => {
    localStorage.removeItem('user');
    console.log('User data removed');
  },
  isAuthenticated: () => {
    const token = tokenUtils.get();
    const user = userUtils.get();
    const isAuth = !!(token && user && !tokenUtils.isExpired(token));
    console.log('Authentication check:', { hasToken: !!token, hasUser: !!user, isAuth });
    return isAuth;
  }
};

// Utilidades adicionales para trabajar con la configuración
export const configUtils = {
  // Obtener configuración completa
  getConfig: async () => {
    if (!serverConfig) {
      await loadServerConfig();
    }
    return serverConfig;
  },
  
  // Obtener URL base de la API
  getApiUrl: getApiBaseUrl,
  
  // Obtener URL de assets
  getAssetsUrl: getAssetsUrl,
  
  // Recargar configuración
  reload: async () => {
    configPromise = null;
    serverConfig = null;
    return await loadServerConfig();
  }
};

// Función para debugging - mostrar estado actual de la API
export const debugApiState = async () => {
  const config = await configUtils.getConfig();
  console.log('API Debug State:', {
    baseURL: config.api.baseUrl,
    assetsURL: config.api.assetsUrl,
    hasToken: !!tokenUtils.get(),
    isAuthenticated: userUtils.isAuthenticated(),
    isRefreshing,
    queueLength: failedQueue.length,
    serverConfig: config
  });
};

// Inicializar la configuración al importar el módulo
loadServerConfig().catch(console.error);

export default apiRequest;