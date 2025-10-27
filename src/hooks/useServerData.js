// src/hooks/useServerData.js
import { useState, useEffect, useCallback, useRef } from 'react';
import serverService from '../services/serverService';

export const useServerData = () => {
  const [data, setData] = useState({
    stats: null,
    status: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  
  const isLoadingRef = useRef(false);

  const fetchServerData = useCallback(async () => {
    if (isLoadingRef.current) {
      console.log('⏳ Ya hay una petición en curso, saltando...');
      return;
    }

    try {
      isLoadingRef.current = true;
      setLoading(true);
      setError(null);
      
      console.log('🔄 Cargando datos del servidor...');

      // Usar getServerStatus() que devuelve el formato correcto
      const response = await serverService.getServerStatus();
      
      console.log('📊 Resultado recibido:', response);
      
      if (response && response.success) {
        setData({
          stats: response.data || null,
          status: response.data || null // Mismo dato para ambos
        });
        setError(null);
      } else {
        throw new Error('Respuesta del servidor no exitosa');
      }

      setLastUpdate(new Date());
      console.log('✅ Datos cargados correctamente');

    } catch (err) {
      console.error('❌ Error cargando datos del servidor:', err);
      setError(err.message || 'Error loading server data');
      
      // Fallback data si falla la API
      setData({
        stats: {
          players: { online: 0 },
          database: { characters: false, auth: false },
          uptime: 0,
          uptimePercentage: 0
        },
        status: {
          online: false,
          uptime: 0,
          uptimePercentage: 0
        }
      });
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  }, []);

  useEffect(() => {
    console.log('🚀 Montando useServerData, cargando datos iniciales...');
    fetchServerData();
  }, [fetchServerData]);

  useEffect(() => {
    const interval = setInterval(() => {
      console.log('🔄 Auto-refresh de datos del servidor...');
      fetchServerData();
    }, 5 * 60 * 1000);
    
    return () => {
      console.log('🛑 Limpiando interval de auto-refresh');
      clearInterval(interval);
    };
  }, [fetchServerData]);

  const refresh = useCallback(() => {
    console.log('🔄 Refresh manual solicitado...');
    fetchServerData();
  }, [fetchServerData]);

  // Helper functions corregidas para la estructura de tu API
const getServerStats = useCallback(() => {
  if (!data.status) {
    return {
      onlinePlayers: 0,
      totalAccounts: 0,
      totalCharacters: 0,
      totalGuilds: 0,
      uptime: 0
    };
  }

  // Acceder a la nueva estructura con statistics
  return {
    onlinePlayers: data.status.players?.online || 0,
    totalAccounts: data.status.statistics?.totalAccounts || 0,
    totalCharacters: data.status.statistics?.totalCharacters || 0,
    totalGuilds: data.status.statistics?.totalGuilds || 0,
    uptime: data.status.uptime || 0
  };
}, [data.status]);

  const isServerOnline = useCallback(() => {
    const online = data.status?.online === true;
    console.log('🔍 Estado del servidor:', online ? 'ONLINE' : 'OFFLINE');
    return online;
  }, [data.status]);

  const getUptimePercentage = useCallback(() => {
    if (!data.status?.uptimePercentage) return '0.0';
    return data.status.uptimePercentage.toFixed(1);
  }, [data.status]);

  useEffect(() => {
    console.log('📈 Estado actual del hook:', {
      loading,
      hasStats: !!data.stats,
      hasStatus: !!data.status,
      error: error,
      lastUpdate: lastUpdate?.toLocaleTimeString(),
      onlinePlayers: data.stats?.players?.online
    });
  }, [loading, data, error, lastUpdate]);

  return {
    data,
    loading,
    error,
    lastUpdate,
    refresh,
    getServerStats,
    isServerOnline,
    getUptimePercentage
  };
};

// Hook simplificado para stats específicos usando getServerStats()
export const useServerStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const response = await serverService.getServerStats();
      
      if (response && response.success) {
        setStats(response.data);
        setError(null);
      } else {
        throw new Error('Respuesta no exitosa');
      }
    } catch (err) {
      setError(err.message);
      setStats({
        players: { online: 0 },
        database: { characters: false, auth: false }
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, loading, error, refresh: fetchStats };
};

// Hook específico para el estado del servidor
export const useServerStatus = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true);
      const response = await serverService.getServerStatus();
      
      if (response && response.success) {
        setStatus(response.data);
        setError(null);
      } else {
        throw new Error('Respuesta no exitosa');
      }
    } catch (err) {
      setError(err.message);
      setStatus({
        online: false,
        uptime: 0,
        uptimePercentage: 0
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  return { status, loading, error, refresh: fetchStatus };
};