// src/services/starterPackService.js
import { apiRequest, API_ENDPOINTS } from '../config/api';

class StarterPackService {
  constructor() {
    this.cache = new Map();
    this.cacheTimestamps = new Map();
    this.cacheTTL = 5 * 60 * 1000; // 5 minutos
  }

  // Helper para verificar caché válido
  isCacheValid(key) {
    const timestamp = this.cacheTimestamps.get(key);
    return timestamp && (Date.now() - timestamp < this.cacheTTL);
  }

  // Helper para manejo unificado de respuestas
  handleResponse(response, fallbackData = null) {
    if (response.data.success) {
      return {
        success: true,
        data: response.data.data || response.data,
        message: response.data.message || 'Operación exitosa'
      };
    }
    
    if (fallbackData) {
      return {
        success: true,
        data: fallbackData,
        fallback: true,
        message: 'Usando datos por defecto'
      };
    }
    
    throw new Error(response.data.message || 'Error en la operación');
  }

  // Configuración general del starter pack
  async getConfig(force = false) {
    const cacheKey = 'starterpack_config';
    
    if (!force && this.isCacheValid(cacheKey)) {
      return { success: true, data: this.cache.get(cacheKey), fromCache: true };
    }

    try {
      const response = await apiRequest.get(API_ENDPOINTS.ADMIN.STARTER_PACK.GET_CONFIG);
      const result = this.handleResponse(response, this.getDefaultConfig());
      
      this.cache.set(cacheKey, result.data);
      this.cacheTimestamps.set(cacheKey, Date.now());
      
      return result;
    } catch (error) {
      console.error('Error getting config:', error);
      return this.handleResponse({ data: { success: false }}, this.getDefaultConfig());
    }
  }

  async updateConfig(config) {
    try {
      const response = await apiRequest.put(API_ENDPOINTS.ADMIN.STARTER_PACK.UPDATE_CONFIG, config);
      const result = this.handleResponse(response);
      
      // Actualizar caché
      this.cache.set('starterpack_config', config);
      this.cacheTimestamps.set('starterpack_config', Date.now());
      
      return result;
    } catch (error) {
      console.error('Error updating config:', error);
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  // Equipamiento por raza/clase
  async getEquipmentByRaceClass(raceId, classId, force = false) {
    const cacheKey = `equipment_${raceId}_${classId}`;
    
    if (!force && this.isCacheValid(cacheKey)) {
      return { success: true, data: this.cache.get(cacheKey), fromCache: true };
    }

    try {
      const response = await apiRequest.get(API_ENDPOINTS.ADMIN.EQUIPMENTS.BY_RACE_CLASS(raceId, classId));
      const result = this.handleResponse(response);
      
      this.cache.set(cacheKey, result.data);
      this.cacheTimestamps.set(cacheKey, Date.now());
      
      return result;
    } catch (error) {
      console.error('Error getting equipment:', error);
      
      // Retornar estructura vacía para 404
      if (error.response?.status === 404) {
        return {
          success: true,
          data: null,
          message: 'No hay configuración para esta combinación'
        };
      }
      
      throw error;
    }
  }

  async saveEquipmentConfig(raceId, classId, equipmentData) {
    try {
      const dataToSend = {
        raceId: parseInt(raceId),
        classId: parseInt(classId),
        equipment: equipmentData.equipment || [],
        enabled: equipmentData.enabled !== false
      };

      const response = await apiRequest.post(API_ENDPOINTS.ADMIN.EQUIPMENTS.SAVE, dataToSend);
      const result = this.handleResponse(response);
      
      // Actualizar caché
      const cacheKey = `equipment_${raceId}_${classId}`;
      this.cache.set(cacheKey, result.data);
      this.cacheTimestamps.set(cacheKey, Date.now());
      
      return result;
    } catch (error) {
      console.error('Error saving equipment:', error);
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  async deleteEquipmentConfig(raceId, classId) {
    try {
      const response = await apiRequest.delete(API_ENDPOINTS.ADMIN.EQUIPMENTS.DELETE(raceId, classId));
      const result = this.handleResponse(response);
      
      // Limpiar caché
      this.cache.delete(`equipment_${raceId}_${classId}`);
      
      return result;
    } catch (error) {
      console.error('Error deleting equipment:', error);
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  async duplicateEquipmentConfig(sourceRaceId, sourceClassId, targetRaceId, targetClassId) {
    try {
      const response = await apiRequest.post(API_ENDPOINTS.ADMIN.EQUIPMENTS.DUPLICATE, {
        sourceRaceId: parseInt(sourceRaceId),
        sourceClassId: parseInt(sourceClassId),
        targetRaceId: parseInt(targetRaceId),
        targetClassId: parseInt(targetClassId)
      });
      
      const result = this.handleResponse(response);
      
      // Limpiar caché del target
      this.cache.delete(`equipment_${targetRaceId}_${targetClassId}`);
      
      return result;
    } catch (error) {
      console.error('Error duplicating equipment:', error);
      throw new Error(error.response?.data?.message || error.message);
    }
  }

  // Validaciones básicas
  validateConfig(config) {
    const errors = [];
    
    if (!config) {
      errors.push('La configuración es requerida');
      return { isValid: false, errors };
    }

    if (!config.level || config.level < 1 || config.level > 80) {
      errors.push('El nivel debe estar entre 1 y 80');
    }

    if (config.gold < 0 || config.gold > 999999) {
      errors.push('El oro debe estar entre 0 y 999,999');
    }

    if (!config.startingLocation) {
      errors.push('La ubicación inicial es requerida');
    }

    return { isValid: errors.length === 0, errors };
  }

  // Configuración por defecto
  getDefaultConfig() {
    return {
      enabled: true,
      level: 1,
      gold: 0,
      silver: 0,
      copper: 100,
      startingLocation: {
        map: 0,
        zone: 12,
        x: -8949.95,
        y: -132.493,
        z: 83.5312,
        o: 0
      },
      items: []
    };
  }

  // Limpiar caché
  clearCache() {
    this.cache.clear();
    this.cacheTimestamps.clear();
  }
}

// Instancia singleton
export const starterPackService = new StarterPackService();
export default starterPackService;