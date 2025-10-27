// src/components/providers/ConfigProvider.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

// Configuración por defecto (debería coincidir con tu server-config.json)
const DEFAULT_CONFIG = {
  server: {
    name: 'Wow Ensenada',
    version: '3.3.5a',
    expansion: 'Wrath of the Lich King',
    type: 'PvP',
    description: 'El servidor privado más épico de World of Warcraft',
    maxPlayers: 200,
    rates: { xp: 'x4', drop: 'x3', reputation: 'x2' },
    host: 'wow.arlid.dev',
    port: 8085,
    worldPort: 8085,
    soapPort: 7878,
  },
  realm: {
    name: 'Icecrown Citadel',
    type: 'PvP',
    timezone: 'Baja California/Mexico',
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

// Crear contexto
const ConfigContext = createContext({
  config: DEFAULT_CONFIG,
  loading: true,
  error: null,
  reload: () => {},
});

// Hook para usar la configuración
export const useConfig = () => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig debe usarse dentro de ConfigProvider');
  }
  return context;
};

// Provider de configuración
export const ConfigProvider = ({ children }) => {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Función para cargar configuración
  const loadConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Cargando configuración desde /server-config.json...');
      
      const response = await fetch('/server-config.json', {
        cache: 'no-cache',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const serverConfig = await response.json();
      
      // Merge con configuración por defecto
      const mergedConfig = mergeDeep(DEFAULT_CONFIG, serverConfig);
      
      setConfig(mergedConfig);
      
      console.log('✅ Configuración cargada correctamente:', mergedConfig.server.name);
      
    } catch (err) {
      console.warn('⚠️ Error cargando configuración, usando valores por defecto:', err);
      setError(err.message);
      setConfig(DEFAULT_CONFIG); // Usar configuración por defecto
    } finally {
      setLoading(false);
    }
  };

  // Cargar configuración al montar
  useEffect(() => {
    loadConfig();
  }, []);

  // Función para recargar configuración
  const reload = () => {
    loadConfig();
  };

  const value = {
    config,
    loading,
    error,
    reload,
  };

  return (
    <ConfigContext.Provider value={value}>
      {children}
    </ConfigContext.Provider>
  );
};

// Hook personalizado para características específicas
export const useFeature = (featureName) => {
  const { config } = useConfig();
  return config?.features?.[featureName] || false;
};

// Hook para información del servidor
export const useServerInfo = () => {
  const { config } = useConfig();
  
  return {
    name: config.server.name,
    version: config.server.version,
    expansion: config.server.expansion,
    type: config.server.type,
    description: config.server.description,
    title: `${config.server.name} - ${config.server.expansion}`,
    realmlist: `set realmlist ${config.server.host}`,
    rates: config.server.rates,
    maxPlayers: config.server.maxPlayers
  };
};

// Hook para verificar mantenimiento
export const useMaintenance = () => {
  const { config } = useConfig();
  return {
    enabled: config?.maintenance?.enabled || false,
    message: config?.maintenance?.message || 'Servidor en mantenimiento',
    estimatedTime: config?.maintenance?.estimatedTime || 'Desconocido',
  };
};

// Hook para anuncios
export const useAnnouncements = () => {
  const { config } = useConfig();
  return {
    enabled: config?.announcements?.enabled || false,
    messages: config?.announcements?.messages || [],
  };
};

export default ConfigProvider;