// src/services/storeService.js
import { api, API_ENDPOINTS } from '../config/api';

/**
 * Servicio para manejar todas las operaciones relacionadas con la tienda
 */
export const storeService = {
  /**
   * Obtener items de la tienda
   */
  async getItems({ category = null, search = '', sort = 'name', page = 1, limit = 50 } = {}) {
    console.log('Obteniendo items de la tienda...', { category, search, sort });
    
    const params = {
      page,
      limit,
      sort
    };
    
    if (category && category !== 'featured') {
      params.category = category;
    }
    
    if (search) {
      params.search = search;
    }
    
    const response = await api.get(API_ENDPOINTS.STORE.ITEMS, params);
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cargar items de la tienda');
    }
    
    return response.data.data;
  },

  /**
   * Obtener detalles de un item específico
   */
  async getItemDetails(itemId) {
    console.log('Obteniendo detalles del item:', itemId);
    
    const response = await api.get(API_ENDPOINTS.STORE.ITEM_DETAILS(itemId));
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cargar detalles del item');
    }
    
    return response.data.data;
  },

  /**
   * Obtener balance del usuario (gemas)
   */
  async getUserBalance() {
    console.log('Obteniendo balance del usuario...');
    
    const response = await api.get(API_ENDPOINTS.STORE.USER_BALANCE);
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cargar balance del usuario');
    }
    
    return response.data.data;
  },

  /**
   * Realizar una compra
   */
  async purchaseItem({ itemId, characterId, quantity = 1 }) {
    console.log('Realizando compra...', { itemId, characterId, quantity });
    
    const response = await api.post(API_ENDPOINTS.STORE.PURCHASE, {
      item_id: itemId,
      character_id: characterId,
      quantity
    });
    
    if (!response.success) {
      throw new Error(response.error || 'Error al realizar la compra');
    }
    
    return response.data.data;
  },

  /**
   * Obtener historial de compras del usuario
   */
  async getUserPurchases({ page = 1, limit = 20 } = {}) {
    console.log('Obteniendo historial de compras...');
    
    const response = await api.get(API_ENDPOINTS.STORE.USER_PURCHASES, { page, limit });
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cargar historial de compras');
    }
    
    return response.data.data;
  },

  /**
   * Obtener categorías disponibles
   */
  async getCategories() {
    console.log('Obteniendo categorías de la tienda...');
    
    const response = await api.get(API_ENDPOINTS.STORE.CATEGORIES);
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cargar categorías');
    }
    
    return response.data.data;
  },

  /**
   * Obtener items destacados
   */
  async getFeaturedItems(limit = 12) {
    console.log('Obteniendo items destacados...');
    
    const response = await api.get(API_ENDPOINTS.STORE.FEATURED, { limit });
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cargar items destacados');
    }
    
    return response.data.data;
  },

  /**
   * Verificar disponibilidad de un item
   */
  async checkItemAvailability(itemId) {
    console.log('Verificando disponibilidad del item:', itemId);
    
    const response = await api.get(API_ENDPOINTS.STORE.ITEM_AVAILABILITY(itemId));
    
    if (!response.success) {
      throw new Error(response.error || 'Error al verificar disponibilidad');
    }
    
    return response.data.data;
  },

  /**
   * Obtener estadísticas de la tienda (para admin)
   */
  async getStoreStats() {
    console.log('Obteniendo estadísticas de la tienda...');
    
    const response = await api.get(API_ENDPOINTS.STORE.STATISTICS);
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cargar estadísticas');
    }
    
    return response.data.data;
  },

  /**
   * Cancelar una compra pendiente
   */
  async cancelPurchase(purchaseId) {
    console.log('Cancelando compra:', purchaseId);
    
    const response = await api.post(API_ENDPOINTS.STORE.CANCEL_PURCHASE(purchaseId));
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cancelar la compra');
    }
    
    return response.data.data;
  },

  /**
   * Marcar compra como entregada (para admin)
   */
  async markAsDelivered(purchaseId) {
    console.log('📦 Marcando compra como entregada:', purchaseId);
    
    const response = await api.post(API_ENDPOINTS.STORE.MARK_DELIVERED(purchaseId));
    
    if (!response.success) {
      throw new Error(response.error || 'Error al marcar como entregada');
    }
    
    return response.data.data;
  },

  /**
   * Obtener compras pendientes de entrega (para admin)
   */
  async getPendingDeliveries({ page = 1, limit = 50 } = {}) {
    console.log('Obteniendo entregas pendientes...');
    
    const response = await api.get(API_ENDPOINTS.STORE.PENDING_DELIVERIES, { page, limit });
    
    if (!response.success) {
      throw new Error(response.error || 'Error al cargar entregas pendientes');
    }
    
    return response.data.data;
  }
};