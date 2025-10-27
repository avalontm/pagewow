// src/utils/config.js
/**
 * Configuración de la aplicación
 * Carga la configuración desde /server-config.json de forma dinámica
 */

// Configuración por defecto (fallback)
const DEFAULT_CONFIG = {
  server: {
    name: 'AzerothCore Legends',
    version: '3.3.5a',
    expansion: 'Wrath of the Lich King',
    type: 'PvP',
    description: 'El servidor privado más épico de World of Warcraft',
    maxPlayers: 2000,
    rates: {
      xp: 'x4',
      drop: 'x3',
      reputation: 'x2',
    },
    host: 'wow.arlid.dev',
    port: 8085,
    worldPort: 8085,
    soapPort: 7878,
  },
  realm: {
    name: 'Icecrown Citadel',
    type: 'PvP',
    timezone: 'Europe/Madrid',
    language: 'es',
  },
  app: {
    name: 'WoW Server Panel',
    version: '1.0.0',
    title: 'World of Warcraft - Servidor Privado',
    description: 'Únete a la aventura más épica en nuestro servidor de alta calidad',
    devMode: true,
    mockApi: false,
  },
  api: {
    baseUrl: 'http://localhost:3000/api',
    assetsUrl: 'http://localhost:3000/assets',
  },
  features: {
    registration: true,
    guilds: true,
    pvpRankings: true,
    armory: false,
    statistics: true,
    donations: false,
  },
  social: {
    discord: 'https://discord.gg/tu-servidor',
    facebook: '',
    twitter: '',
    supportEmail: 'support@tu-servidor.com',
  },
  theme: {
    primaryColor: '#3b82f6',
    secondaryColor: '#8b5cf6',
    accentColor: '#10b981',
    logoUrl: '/images/logo.png',
    faviconUrl: '/favicon.ico',
  },
  maintenance: {
    enabled: false,
    message: 'El servidor está en mantenimiento. Volveremos pronto.',
    estimatedTime: '2 horas',
  },
  announcements: {
    enabled: true,
    messages: [
      '¡Bienvenidos a AzerothCore Legends!',
      'Evento especial este fin de semana - Doble XP',
      'Únete a nuestro Discord para estar al día'
    ],
  },
};

// Variable para almacenar la configuración cargada
let loadedConfig = null;
let configLoading = false;

// Función para cargar la configuración desde el archivo JSON
const loadConfigFromFile = async () => {
  if (configLoading) return loadedConfig || DEFAULT_CONFIG;
  
  configLoading = true;
  
  try {
    console.log('Cargando configuración desde /server-config.json...');
    
    const response = await fetch('/server-config.json', {
      cache: 'no-cache', // Asegurar que siempre obtenga la versión más reciente
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    
    const config = await response.json();
    
    // Merge con la configuración por defecto para asegurar que no falten propiedades
    loadedConfig = mergeDeep(DEFAULT_CONFIG, config);
    
    console.log('Configuración cargada exitosamente:', loadedConfig);
    
    return loadedConfig;
  } catch (error) {
    console.warn('No se pudo cargar server-config.json, usando configuración por defecto:', error);
    loadedConfig = DEFAULT_CONFIG;
    return DEFAULT_CONFIG;
  } finally {
    configLoading = false;
  }
};

// Función para hacer merge profundo de objetos
const mergeDeep = (target, source) => {
  const output = Object.assign({}, target);
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) Object.assign(output, { [key]: source[key] });
        else output[key] = mergeDeep(target[key], source[key]);
      } else {
        Object.assign(output, { [key]: source[key] });
      }
    });
  }
  return output;
};

const isObject = (item) => {
  return item && typeof item === 'object' && !Array.isArray(item);
};

// Función para recargar la configuración
export const reloadConfig = async () => {
  loadedConfig = null;
  configLoading = false;
  return await loadConfigFromFile();
};

// Hook para React que carga la configuración de forma asíncrona
export const useConfig = () => {
  const [config, setConfig] = React.useState(DEFAULT_CONFIG);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  
  React.useEffect(() => {
    loadConfigFromFile()
      .then(loadedConfig => {
        setConfig(loadedConfig);
        setError(null);
      })
      .catch(err => {
        console.error('Error loading config:', err);
        setError(err);
        setConfig(DEFAULT_CONFIG);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  
  const reload = async () => {
    setLoading(true);
    try {
      const newConfig = await reloadConfig();
      setConfig(newConfig);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };
  
  return { config, loading, error, reload };
};

// Cargar configuración inicial de forma síncrona para compatibilidad
if (typeof window !== 'undefined') {
  // En el navegador, cargar de forma asíncrona
  loadConfigFromFile();
} else {
  // En el servidor (SSR), usar configuración por defecto
  loadedConfig = DEFAULT_CONFIG;
}

// Exportar la configuración (puede ser por defecto hasta que se cargue el JSON)
export const CONFIG = loadedConfig || DEFAULT_CONFIG;

// Funciones helper actualizadas
export const getServerInfo = () => (loadedConfig || DEFAULT_CONFIG).server;
export const getAppInfo = () => (loadedConfig || DEFAULT_CONFIG).app;
export const getApiConfig = () => (loadedConfig || DEFAULT_CONFIG).api;
export const getFeatures = () => (loadedConfig || DEFAULT_CONFIG).features;
export const getSocialLinks = () => (loadedConfig || DEFAULT_CONFIG).social;
export const getThemeConfig = () => (loadedConfig || DEFAULT_CONFIG).theme;
export const getRealmInfo = () => (loadedConfig || DEFAULT_CONFIG).realm;
export const getMaintenanceInfo = () => (loadedConfig || DEFAULT_CONFIG).maintenance;
export const getAnnouncements = () => (loadedConfig || DEFAULT_CONFIG).announcements;

// Función para obtener la configuración actual (asíncrona)
export const getCurrentConfig = async () => {
  if (loadedConfig) return loadedConfig;
  return await loadConfigFromFile();
};

// Función para obtener el título completo del servidor
export const getServerTitle = () => {
  const config = loadedConfig || DEFAULT_CONFIG;
  return `${config.server.name} - ${config.server.expansion}`;
};

// Función para obtener la descripción completa
export const getServerDescription = () => {
  const config = loadedConfig || DEFAULT_CONFIG;
  return `${config.server.description}. Versión ${config.server.version}, Rates ${config.server.rates.xp}`;
};

// Función para verificar si una característica está habilitada
export const isFeatureEnabled = (feature) => {
  const config = loadedConfig || DEFAULT_CONFIG;
  return config.features[feature] === true;
};

// Función para verificar si el mantenimiento está activo
export const isMaintenanceMode = () => {
  const config = loadedConfig || DEFAULT_CONFIG;
  return config.maintenance?.enabled === true;
};

// Función para obtener información de conexión del servidor
export const getConnectionInfo = () => {
  const config = loadedConfig || DEFAULT_CONFIG;
  return {
    host: config.server.host,
    port: config.server.port,
    realmlist: `set realmlist ${config.server.host}`,
  };
};

// Función para debug en desarrollo
export const logConfig = () => {
  const config = loadedConfig || DEFAULT_CONFIG;
  if (config.app.devMode) {
    console.log('🎮 WoW Server Configuration:', config);
  }
};

// Función para guardar configuración (solo en desarrollo)
export const saveConfig = async (newConfig) => {
  if (process.env.NODE_ENV === 'production') {
    console.warn('saveConfig no está disponible en producción');
    return false;
  }
  
  try {
    // En desarrollo, mostrar la configuración que se debería guardar
    console.log('💾 Configuración para guardar en server-config.json:');
    console.log(JSON.stringify(newConfig, null, 2));
    
    // Actualizar configuración en memoria
    loadedConfig = newConfig;
    
    return true;
  } catch (error) {
    console.error('Error guardando configuración:', error);
    return false;
  }
};

// Exportar la configuración como default también
export default loadedConfig || DEFAULT_CONFIG;