// src/utils/formatters.js
export const formatters = {
  // Formatear tiempo de juego
  playTime: (seconds) => {
    if (!seconds || seconds <= 0) return '0m';
    
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    let formatted = '';
    if (days > 0) formatted += `${days}d `;
    if (hours > 0) formatted += `${hours}h `;
    if (minutes > 0) formatted += `${minutes}m`;
    
    return formatted.trim() || '1m';
  },

  // Formatear dinero (copper to gold/silver/copper)
  money: (copper) => {
    if (!copper || copper <= 0) return '0c';
    
    const gold = Math.floor(copper / 10000);
    const silver = Math.floor((copper % 10000) / 100);
    const remainingCopper = copper % 100;
    
    let formatted = '';
    if (gold > 0) formatted += `${gold}g `;
    if (silver > 0) formatted += `${silver}s `;
    if (remainingCopper > 0) formatted += `${remainingCopper}c`;
    
    return formatted.trim() || '0c';
  },

  // Formatear fechas
  date: (dateString, options = {}) => {
    if (!dateString) return 'Desconocida';
    
    const date = new Date(dateString);
    const defaultOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...options
    };
    
    return date.toLocaleDateString('es-ES', defaultOptions);
  },

  // Formatear fechas con hora
  dateTime: (dateString) => {
    if (!dateString) return 'Nunca';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  // Formatear números grandes
  number: (num) => {
    if (!num) return '0';
    return num.toLocaleString('es-ES');
  }
};