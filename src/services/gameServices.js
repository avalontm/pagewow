// src/services/gameServices.js
import { apiRequest, API_ENDPOINTS } from '../config/api';

// ============================================
// SERVICIOS DE JUGADORES
// ============================================
export const playerServices = {
  // Obtener ranking de jugadores 
  getRanking: async (params = {}) => {
    try {
      const { page = 1, limit = 100, offset = 0, sortBy = 'level', order = 'desc', class: classFilter } = params;
      
      const response = await apiRequest.get(API_ENDPOINTS.RANKINGS.CHARACTERS, {
        params: { 
          limit, 
          offset: offset || (page - 1) * limit,
          class: classFilter 
        }
      });
      
      // Formatear la respuesta para el frontend
      const data = response.data;
      return {
        players: data.data || [],
        characters: data.data || [],
        pagination: {
          currentPage: page,
          totalPages: Math.ceil((data.pagination?.total || data.data?.length || 0) / limit),
          totalItems: data.pagination?.total || data.data?.length || 0,
          itemsPerPage: limit
        },
        success: data.success !== false
      };
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener ranking de jugadores');
    }
  },

  // Obtener detalles de un jugador
  getPlayerDetails: async (playerId) => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.DETAILS(playerId));
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener detalles del jugador');
    }
  },

  // Buscar jugadores
  searchPlayers: async (query, filters = {}) => {
    try {
      const { limit = 20 } = filters;
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.SEARCH, {
        params: { q: query, limit }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al buscar jugadores');
    }
  },

  // Obtener top jugadores
  getTopPlayers: async (limit = 10) => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.RANKINGS.CHARACTERS, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error al obtener top jugadores');
    }
  },

  // Obtener jugadores online
  getOnlinePlayers: async () => {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.ONLINE);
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
      const { page = 1, limit = 100, offset = 0, sortBy = 'level', order = 'desc' } = params;
      
      const response = await apiRequest.get(API_ENDPOINTS.RANKINGS.GUILDS, {
        params: { 
          limit, 
          offset: offset || (page - 1) * limit 
        }
      });
      
      // Formatear la respuesta para el frontend
      const data = response.data;
      return {
        guilds: data.data || [],
        pagination: {
          currentPage: page,
          totalPages: Math.ceil((data.pagination?.total || data.data?.length || 0) / limit),
          totalItems: data.pagination?.total || data.data?.length || 0,
          itemsPerPage: limit
        },
        success: data.success !== false
      };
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