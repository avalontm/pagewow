import { apiRequest, API_ENDPOINTS } from '../config/api';

// ============================================
// SERVICIOS DE JUGADORES
// ============================================
export const playerServices = {
  // Obtener ranking de jugadores
  getRanking: async (params = {}) => {
    try {
      const { page = 1, limit = 50, sortBy = 'level', order = 'desc' } = params;
      const response = await apiRequest.get(API_ENDPOINTS.PLAYERS.RANKING, {
        params: { page, limit, sortBy, order }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener ranking de jugadores');
    }
  },

  // Obtener detalles de un jugador
  getPlayerDetails: async (playerId) => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.PLAYERS.DETAILS(playerId));
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener detalles del jugador');
    }
  },

  // Buscar jugadores
  searchPlayers: async (query, filters = {}) => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.PLAYERS.SEARCH, {
        params: { q: query, ...filters }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al buscar jugadores');
    }
  },

  // Obtener top PvP
  getTopPvP: async (limit = 10) => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.PLAYERS.TOP_PVP, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener top PvP');
    }
  },

  // Obtener jugadores online
  getOnlinePlayers: async () => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.PLAYERS.ONLINE);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener jugadores online');
    }
  }
};

// ============================================
// SERVICIOS DE GUILDS
// ============================================
export const guildServices = {
  // Obtener ranking de guilds
  getRanking: async (params = {}) => {
    try {
      const { page = 1, limit = 50, sortBy = 'level', order = 'desc' } = params;
      const response = await apiRequest.get(API_ENDPOINTS.GUILDS.RANKING, {
        params: { page, limit, sortBy, order }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener ranking de guilds');
    }
  },

  // Obtener detalles de una guild
  getGuildDetails: async (guildId) => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.GUILDS.DETAILS(guildId));
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener detalles de la guild');
    }
  },

  // Obtener miembros de una guild
  getGuildMembers: async (guildId) => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.GUILDS.MEMBERS(guildId));
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener miembros de la guild');
    }
  },

  // Buscar guilds
  searchGuilds: async (query) => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.GUILDS.SEARCH, {
        params: { q: query }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al buscar guilds');
    }
  }
};

// ============================================
// SERVICIOS DEL SERVIDOR
// ============================================
export const serverServices = {
  // Obtener estado del servidor
  getServerStatus: async () => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.SERVER.STATUS);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener estado del servidor');
    }
  },

  // Obtener estadísticas del servidor
  getServerStatistics: async () => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.SERVER.STATISTICS);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener estadísticas del servidor');
    }
  },

  // Obtener jugadores online en tiempo real
  getOnlinePlayersCount: async () => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.SERVER.ONLINE_PLAYERS);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener jugadores online');
    }
  }
};

// ============================================
// SERVICIOS DE CUENTA
// ============================================
export const accountServices = {
  // Crear cuenta de juego
  createGameAccount: async (accountData) => {
    try {
      const response = await apiRequest.post(API_ENDPOINTS.ACCOUNT.CREATE, accountData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al crear cuenta de juego');
    }
  },

  // Obtener información de la cuenta
  getAccountInfo: async () => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.ACCOUNT.INFO);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener información de la cuenta');
    }
  },

  // Obtener personajes de la cuenta
  getAccountCharacters: async () => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.ACCOUNT.CHARACTERS);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener personajes de la cuenta');
    }
  }
};

// ============================================
// UTILIDADES
// ============================================
export const apiUtils = {
  // Manejar errores de API de forma consistente
  handleApiError: (error) => {
    if (error.response) {
      // Error de respuesta del servidor
      return {
        status: error.response.status,
        message: error.response.data?.message || 'Error del servidor',
        data: error.response.data
      };
    } else if (error.request) {
      // Error de red
      return {
        status: 0,
        message: 'Error de conexión. Verifica tu conexión a internet.',
        data: null
      };
    } else {
      // Error de configuración
      return {
        status: -1,
        message: error.message || 'Error inesperado',
        data: null
      };
    }
  },

  // Formatear respuestas de API
  formatApiResponse: (response) => {
    return {
      success: true,
      data: response.data,
      message: response.data?.message || 'Operación exitosa',
      status: response.status
    };
  }
};