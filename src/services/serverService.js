// src/services/serverService.js
import { apiRequest, API_ENDPOINTS } from '../config/api';

class ServerService {
  async getServerStats() {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.SERVER.STATISTICS);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Get server stats error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  async getServerStatus() {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.SERVER.STATUS);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Get server status error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  async getOnlinePlayers() {
    try {
      // Usar el endpoint correcto para characters online
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.ONLINE);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Get online players error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  async getTopPlayers(limit = 10) {
    try {
      // Usar el endpoint correcto para rankings de characters
      const response = await apiRequest.get(API_ENDPOINTS.RANKINGS.CHARACTERS, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Get top players error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  async getTopGuilds(limit = 10) {
    try {
      // Usar el endpoint correcto para rankings de guilds
      const response = await apiRequest.get(API_ENDPOINTS.RANKINGS.GUILDS, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Get top guilds error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  // Método específico para obtener rankings de characters con parámetros completos
  async getCharacterRankings(params = {}) {
    try {
      const { limit = 100, offset = 0, class: classFilter } = params;
      const response = await apiRequest.get(API_ENDPOINTS.RANKINGS.CHARACTERS, {
        params: { 
          limit, 
          offset,
          class: classFilter 
        }
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Get character rankings error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  // Método para buscar characters
  async searchCharacters(query, limit = 20) {
    try {
      if (!query || query.length < 2) {
        throw new Error('La búsqueda debe tener al menos 2 caracteres');
      }

      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.SEARCH, {
        params: { q: query, limit }
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Search characters error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  // Método para obtener detalles de un character
  async getCharacterDetails(characterId) {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.DETAILS(characterId));
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      console.error('Get character details error:', errorMessage);
      throw new Error(errorMessage);
    }
  }

  // Obtener datos para el dashboard/homepage
  async getHomepageData() {
    try {
      // Hacer múltiples requests en paralelo
      const [statsResponse, statusResponse, onlineResponse, topPlayersResponse] = await Promise.allSettled([
        this.getServerStats(),
        this.getServerStatus(), 
        this.getOnlinePlayers(),
        this.getTopPlayers(10)
      ]);

      const result = {
        stats: null,
        status: null,
        onlinePlayers: null,
        topPlayers: null,
        errors: []
      };

      if (statsResponse.status === 'fulfilled') {
        result.stats = statsResponse.value;
      } else {
        result.errors.push('Error loading server stats');
        console.warn('Stats failed:', statsResponse.reason);
      }

      if (statusResponse.status === 'fulfilled') {
        result.status = statusResponse.value;
      } else {
        result.errors.push('Error loading server status');
        console.warn('Status failed:', statusResponse.reason);
      }

      if (onlineResponse.status === 'fulfilled') {
        result.onlinePlayers = onlineResponse.value;
      } else {
        result.errors.push('Error loading online players');
        console.warn('Online players failed:', onlineResponse.reason);
      }

      if (topPlayersResponse.status === 'fulfilled') {
        result.topPlayers = topPlayersResponse.value;
      } else {
        result.errors.push('Error loading top players');
        console.warn('Top players failed:', topPlayersResponse.reason);
      }

      return result;
    } catch (error) {
      console.error('Get homepage data error:', error);
      throw new Error('Error loading homepage data');
    }
  }

  // Método helper para manejar paginación
  getPaginationFromResponse(response, currentPage = 1, itemsPerPage = 50) {
    const data = response.data || [];
    const total = response.pagination?.total || data.length;
    
    return {
      currentPage,
      totalPages: Math.ceil(total / itemsPerPage),
      totalItems: total,
      itemsPerPage,
      hasNextPage: currentPage * itemsPerPage < total,
      hasPrevPage: currentPage > 1
    };
  }

  // Método para formatear la respuesta de characters para el frontend
  formatCharactersResponse(response, page = 1, limit = 50) {
    const characters = response.data || [];
    
    return {
      players: characters,
      characters: characters,
      pagination: this.getPaginationFromResponse(response, page, limit),
      success: response.success !== false
    };
  }
}

export default new ServerService();