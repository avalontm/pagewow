// src/utils/validators.js
export const validators = {
  // Validador requerido
  required: (message = 'Este campo es requerido') => (value) => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return message;
    }
    return null;
  },

  // Validador de longitud mínima
  minLength: (min, message) => (value) => {
    if (value && value.length < min) {
      return message || `Debe tener al menos ${min} caracteres`;
    }
    return null;
  },

  // Validador de longitud máxima
  maxLength: (max, message) => (value) => {
    if (value && value.length > max) {
      return message || `No puede tener más de ${max} caracteres`;
    }
    return null;
  },

  // Validador de email
  email: (message = 'Email inválido') => (value) => {
    if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return message;
    }
    return null;
  },

  // Validador de patrón/regex
  pattern: (regex, message = 'Formato inválido') => (value) => {
    if (value && !regex.test(value)) {
      return message;
    }
    return null;
  },

  // Validador de coincidencia de contraseñas
  passwordMatch: (fieldName, message = 'Las contraseñas no coinciden') => (value, allValues) => {
    if (value && allValues[fieldName] && value !== allValues[fieldName]) {
      return message;
    }
    return null;
  },

  // Validador de nombre de usuario
  username: (message = 'Nombre de usuario inválido') => (value) => {
    if (value && !/^[a-zA-Z0-9_]{3,16}$/.test(value)) {
      return message || 'El nombre de usuario debe tener entre 3-16 caracteres y solo contener letras, números y guiones bajos';
    }
    return null;
  },

  // Validador específico para nombres de personajes WoW
  characterName: (message) => (value) => {
    if (!value) return null;
    
    // Limpiar espacios
    const cleanValue = value.trim();
    
    // Verificar longitud
    if (cleanValue.length < 2) {
      return message || 'El nombre debe tener al menos 2 caracteres';
    }
    
    if (cleanValue.length > 12) {
      return message || 'El nombre no puede tener más de 12 caracteres';
    }
    
    // Solo letras permitidas (incluyendo acentos)
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ]+$/.test(cleanValue)) {
      return message || 'El nombre solo puede contener letras';
    }
    
    // Primera letra mayúscula
    if (cleanValue[0] !== cleanValue[0].toUpperCase()) {
      return message || 'El nombre debe comenzar con mayúscula';
    }
    
    // Resto en minúsculas
    if (cleanValue.slice(1) !== cleanValue.slice(1).toLowerCase()) {
      // Sugerir el formato correcto
      const correctName = cleanValue.charAt(0).toUpperCase() + cleanValue.slice(1).toLowerCase();
      return message || `El nombre debe ser "${correctName}" (solo la primera letra mayúscula)`;
    }
    
    // Nombres reservados/prohibidos
    const forbiddenNames = [
      'admin', 'gm', 'gamemaster', 'administrator', 'moderator', 'mod',
      'blizzard', 'wow', 'warcraft', 'alliance', 'horde', 'server', 'bot',
      'test', 'null', 'undefined', 'anonymous', 'guest', 'player'
    ];
    
    if (forbiddenNames.includes(cleanValue.toLowerCase())) {
      return message || 'Este nombre no está permitido';
    }
    
    return null;
  },

  // Validador de contraseña fuerte
  strongPassword: (message) => (value) => {
    if (!value) return null;
    
    const issues = [];
    
    if (value.length < 8) {
      issues.push('al menos 8 caracteres');
    }
    
    if (!/[a-z]/.test(value)) {
      issues.push('una letra minúscula');
    }
    
    if (!/[A-Z]/.test(value)) {
      issues.push('una letra mayúscula');
    }
    
    if (!/\d/.test(value)) {
      issues.push('un número');
    }
    
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value)) {
      issues.push('un carácter especial');
    }
    
    if (issues.length > 0) {
      return message || `La contraseña debe incluir: ${issues.join(', ')}`;
    }
    
    return null;
  },

  // Validador de selección requerida
  requiredSelect: (message = 'Debes hacer una selección') => (value) => {
    if (value === null || value === undefined || value === '' || value === 0) {
      return message;
    }
    return null;
  },

  // Validador de número
  number: (message = 'Debe ser un número válido') => (value) => {
    if (value && isNaN(Number(value))) {
      return message;
    }
    return null;
  },

  // Validador de rango numérico
  numberRange: (min, max, message) => (value) => {
    const num = Number(value);
    if (!isNaN(num) && (num < min || num > max)) {
      return message || `Debe estar entre ${min} y ${max}`;
    }
    return null;
  },

  // Validador de URL
  url: (message = 'URL inválida') => (value) => {
    if (value && !/^https?:\/\/.+/.test(value)) {
      return message;
    }
    return null;
  },

  // Validador de fecha
  date: (message = 'Fecha inválida') => (value) => {
    if (value && isNaN(Date.parse(value))) {
      return message;
    }
    return null;
  },

  // Validador personalizado
  custom: (validatorFn, message) => (value, allValues) => {
    try {
      const result = validatorFn(value, allValues);
      return result ? null : (message || 'Valor inválido');
    } catch (error) {
      return message || 'Error de validación';
    }
  },

  // Validador condicional
  conditional: (condition, validator) => (value, allValues) => {
    if (condition(allValues)) {
      return validator(value, allValues);
    }
    return null;
  },

  // Validador para archivos
  file: (options = {}) => (file) => {
    if (!file) {
      return options.required ? 'Archivo requerido' : null;
    }
    
    // Validar tipo de archivo
    if (options.types && !options.types.includes(file.type)) {
      return `Tipo de archivo no permitido. Permitidos: ${options.types.join(', ')}`;
    }
    
    // Validar tamaño
    if (options.maxSize && file.size > options.maxSize) {
      const maxSizeMB = (options.maxSize / 1024 / 1024).toFixed(1);
      return `El archivo es demasiado grande. Máximo: ${maxSizeMB}MB`;
    }
    
    return null;
  },

  // Validador para múltiples valores (checkboxes)
  multipleRequired: (min = 1, message) => (values) => {
    const selectedCount = Array.isArray(values) ? values.filter(Boolean).length : 0;
    if (selectedCount < min) {
      return message || `Debes seleccionar al menos ${min} opción${min > 1 ? 'es' : ''}`;
    }
    return null;
  },

  // Validador de código postal
  postalCode: (message = 'Código postal inválido') => (value) => {
    if (value && !/^\d{5}(-\d{4})?$/.test(value)) {
      return message;
    }
    return null;
  },

  // Validador de teléfono
  phone: (message = 'Número de teléfono inválido') => (value) => {
    if (value && !/^\+?[\d\s\-\(\)]+$/.test(value)) {
      return message;
    }
    return null;
  }
};

// Función auxiliar para componer múltiples validadores
export const composeValidators = (...validators) => (value, allValues) => {
  for (const validator of validators) {
    const error = validator(value, allValues);
    if (error) return error;
  }
  return null;
};

// Función para validar formularios completos
export const validateForm = (values, validationSchema) => {
  const errors = {};
  
  for (const [fieldName, validators] of Object.entries(validationSchema)) {
    for (const validator of validators) {
      const error = validator(values[fieldName], values);
      if (error) {
        errors[fieldName] = error;
        break; // Solo mostrar el primer error por campo
      }
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export default validators;