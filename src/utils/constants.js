// ============================================
// CONSTANTES DE WORLD OF WARCRAFT
// ============================================

// Clases de WoW con sus colores correspondientes
export const WOW_CLASSES = {
  1: { name: 'Warrior', color: '#C79C6E', icon: '⚔️' },
  2: { name: 'Paladin', color: '#F58CBA', icon: '🛡️' },
  3: { name: 'Hunter', color: '#ABD473', icon: '🏹' },
  4: { name: 'Rogue', color: '#FFF569', icon: '🗡️' },
  5: { name: 'Priest', color: '#FFFFFF', icon: '✨' },
  6: { name: 'Death Knight', color: '#C41F3B', icon: '💀' },
  7: { name: 'Shaman', color: '#0070DE', icon: '⚡' },
  8: { name: 'Mage', color: '#69CCF0', icon: '🔮' },
  9: { name: 'Warlock', color: '#9482C9', icon: '😈' },
  11: { name: 'Druid', color: '#FF7D0A', icon: '🌿' }
};

// Razas de WoW
export const WOW_RACES = {
  // Alianza
  1: { name: 'Human', faction: 'Alliance', icon: '👨' },
  3: { name: 'Dwarf', faction: 'Alliance', icon: '🧔' },
  4: { name: 'Night Elf', faction: 'Alliance', icon: '🧝‍♀️' },
  7: { name: 'Gnome', faction: 'Alliance', icon: '👨‍🔬' },
  11: { name: 'Draenei', faction: 'Alliance', icon: '🔵' },
  
  // Horda
  2: { name: 'Orc', faction: 'Horde', icon: '👹' },
  5: { name: 'Undead', faction: 'Horde', icon: '💀' },
  6: { name: 'Tauren', faction: 'Horde', icon: '🐂' },
  8: { name: 'Troll', faction: 'Horde', icon: '🧌' },
  10: { name: 'Blood Elf', faction: 'Horde', icon: '🧝‍♂️' }
};

// COMBINACIONES WoW 3.3.5
export const RACE_CLASS_COMBINATIONS = {
  // Human (1) - Alianza
  1: [1, 2, 3, 4, 5, 8, 9, 6], // Warrior, Paladin, Hunter, Rogue, Priest, Mage, Warlock, Death Knight
  
  // Orc (2) - Horda
  2: [1, 3, 4, 7, 8, 9, 6], // Warrior, Hunter, Rogue, Shaman, Mage, Warlock, Death Knight
  
  // Dwarf (3) - Alianza
  3: [1, 2, 3, 4, 5, 6], // Warrior, Paladin, Hunter, Rogue, Priest, Death Knight
  
  // Night Elf (4) - Alianza
  4: [1, 3, 4, 5, 11, 6], // Warrior, Hunter, Rogue, Priest, Druid, Death Knight
  
  // Undead (5) - Horda
  5: [1, 4, 5, 8, 9, 6], // Warrior, Rogue, Priest, Mage, Warlock, Death Knight
  
  // Tauren (6) - Horda
  6: [1, 3, 7, 11, 6], // Warrior, Hunter, Shaman, Druid, Death Knight
  
  // Gnome (7) - Alianza
  7: [1, 4, 8, 9, 6], // Warrior, Rogue, Mage, Warlock, Death Knight
  
  // Troll (8) - Horda
  8: [1, 3, 4, 5, 7, 8, 6], // Warrior, Hunter, Rogue, Priest, Shaman, Mage, Death Knight
  
  // Blood Elf (10) - Horda
  10: [1, 2, 3, 4, 5, 8, 9, 6], // Warrior, Paladin, Hunter, Rogue, Priest, Mage, Warlock, Death Knight
  
  // Draenei (11) - Alianza
  11: [1, 2, 3, 5, 7, 8, 6] // Warrior, Paladin, Hunter, Priest, Shaman, Mage, Death Knight
};


// Funciones helper para raza/clase
export const isValidRaceClassCombination = (raceId, classId) => {
  const validClasses = RACE_CLASS_COMBINATIONS[parseInt(raceId)];
  return validClasses && validClasses.includes(parseInt(classId));
};

export const getClassesForRace = (raceId) => {
  const classIds = RACE_CLASS_COMBINATIONS[parseInt(raceId)] || [];
  return classIds.map(classId => ({
    id: classId,
    ...WOW_CLASSES[classId]
  }));
};

export const getRacesForClass = (classId) => {
  const races = [];
  
  Object.entries(RACE_CLASS_COMBINATIONS).forEach(([raceId, classIds]) => {
    if (classIds.includes(parseInt(classId))) {
      races.push({
        id: parseInt(raceId),
        ...WOW_RACES[raceId]
      });
    }
  });
  
  return races.sort((a, b) => {
    if (a.faction !== b.faction) {
      return a.faction === 'Alliance' ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
};

export const getAllValidCombinations = () => {
  const combinations = [];
  
  Object.entries(RACE_CLASS_COMBINATIONS).forEach(([raceId, classIds]) => {
    classIds.forEach(classId => {
      combinations.push({
        raceId: parseInt(raceId),
        classId: parseInt(classId),
        raceName: WOW_RACES[raceId]?.name || 'Unknown',
        className: WOW_CLASSES[classId]?.name || 'Unknown',
        faction: WOW_RACES[raceId]?.faction || 'Unknown'
      });
    });
  });
  
  return combinations.sort((a, b) => {
    if (a.faction !== b.faction) {
      return a.faction === 'Alliance' ? -1 : 1;
    }
    if (a.raceName !== b.raceName) {
      return a.raceName.localeCompare(b.raceName);
    }
    return a.className.localeCompare(b.className);
  });
};

// Facciones
export const FACTIONS = {
  ALLIANCE: {
    id: 'alliance',
    name: 'Alliance',
    color: '#0078D4',
    icon: '🛡️',
    races: [1, 3, 4, 7, 11]
  },
  HORDE: {
    id: 'horde',
    name: 'Horde',
    color: '#DC143C',
    icon: '⚔️',
    races: [2, 5, 6, 8, 10]
  }
};

// Expansiones soportadas
export const EXPANSIONS = {
  VANILLA: { id: 0, name: 'Vanilla', maxLevel: 60 },
  TBC: { id: 1, name: 'The Burning Crusade', maxLevel: 70 },
  WOTLK: { id: 2, name: 'Wrath of the Lich King', maxLevel: 80 }
};

// ============================================
// CONSTANTES DE LA APLICACIÓN
// ============================================

// Estados del servidor
export const SERVER_STATUS = {
  ONLINE: 'online',
  OFFLINE: 'offline',
  MAINTENANCE: 'maintenance'
};

// Tipos de ranking
export const RANKING_TYPES = {
  LEVEL: 'level',
  PVP_KILLS: 'pvp_kills',
  ARENA_RATING: 'arena_rating',
  ACHIEVEMENT_POINTS: 'achievement_points'
};

// Configuración de paginación
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  RANKING_PAGE_SIZE: 50
};

// Roles de usuario
export const USER_ROLES = {
  PLAYER: 'player',
  MODERATOR: 'moderator',
  ADMIN: 'admin',
  DEVELOPER: 'developer'
};

// Niveles de acceso para GM
export const GM_LEVELS = {
  0: 'Player',
  1: 'Moderator',
  2: 'Game Master',
  3: 'Administrator',
  4: 'Console'
};

// ============================================
// CONSTANTES DE INTERFAZ
// ============================================

// Mensajes de la aplicación
export const MESSAGES = {
  ERRORS: {
    NETWORK_ERROR: 'Error de conexión. Verifica tu conexión a internet.',
    SERVER_ERROR: 'Error del servidor. Inténtalo más tarde.',
    UNAUTHORIZED: 'No tienes permisos para realizar esta acción.',
    NOT_FOUND: 'El recurso solicitado no fue encontrado.',
    VALIDATION_ERROR: 'Los datos proporcionados no son válidos.',
    LOGIN_FAILED: 'Usuario o contraseña incorrectos.',
    REGISTER_FAILED: 'Error al crear la cuenta. Verifica los datos.',
    ADMIN_ACCESS_DENIED: 'Acceso denegado. Se requieren permisos de administrador.'
  },
  SUCCESS: {
    LOGIN_SUCCESS: '¡Bienvenido! Has iniciado sesión correctamente.',
    REGISTER_SUCCESS: '¡Cuenta creada exitosamente! Ya puedes iniciar sesión.',
    LOGOUT_SUCCESS: 'Has cerrado sesión correctamente.',
    DATA_UPDATED: 'Datos actualizados correctamente.',
    ACCOUNT_CREATED: 'Cuenta de juego creada exitosamente.',
    CONFIG_SAVED: 'Configuración guardada correctamente.',
    STARTERPACK_UPDATED: 'Configuración del starter pack actualizada.'
  }
};

// Configuración de la interfaz
export const UI_CONFIG = {
  THEME: {
    PRIMARY_COLOR: '#3B82F6',
    SECONDARY_COLOR: '#8B5CF6',
    SUCCESS_COLOR: '#10B981',
    ERROR_COLOR: '#EF4444',
    WARNING_COLOR: '#F59E0B'
  },
  ANIMATION_DURATION: 300,
  TOAST_DURATION: 5000,
  AUTO_REFRESH_INTERVAL: 30000 // 30 segundos
};

// Validaciones de formularios
export const VALIDATION = {
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 20,
    PATTERN: /^[a-zA-Z0-9_]+$/
  },
  PASSWORD: {
    MIN_LENGTH: 6,
    MAX_LENGTH: 50
  },
  EMAIL: {
    PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  CHARACTER_NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 16,
    PATTERN: /^[a-zA-Z]+$/
  },
  ITEM_ID: {
    MIN: 1,
    MAX: 999999
  },
  LEVEL: {
    MIN: 1,
    MAX: 80
  },
  MONEY: {
    MIN: 0,
    MAX_GOLD: 999999,
    MAX_SILVER: 99,
    MAX_COPPER: 99
  }
};

// URLs de recursos estáticos
export const STATIC_URLS = {
  CLASS_ICONS: '/assets/images/classes/',
  RACE_ICONS: '/assets/images/races/',
  FACTION_ICONS: '/assets/images/factions/',
  ACHIEVEMENT_ICONS: '/assets/images/achievements/'
};

// Configuración de caché
export const CACHE_CONFIG = {
  SERVER_STATUS_TTL: 30000, // 30 segundos
  RANKINGS_TTL: 300000,     // 5 minutos
  PLAYER_DATA_TTL: 60000,   // 1 minuto
  GUILD_DATA_TTL: 120000,   // 2 minutos
  ADMIN_CONFIG_TTL: 60000   // 1 minuto para configuraciones admin
};

// Rutas de la aplicación
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  RANKINGS: '/rankings',
  GUILDS: '/guilds',
  STORE: '/store',
  GUILD_DETAIL: '/guild/:id',
  PLAYER_DETAIL: '/player/:id',
  PROFILE: '/profile',
  ACCOUNT: '/account',
  CREATE_CHARACTER: '/create-character',
  
  // Rutas de administración
  ADMIN: '/admin',
  ADMIN_STARTER_PACK: '/admin/starter-pack',
  ADMIN_SERVER_CONFIG: '/admin/server-config',
  ADMIN_USERS: '/admin/users',
  ADMIN_CHARACTERS: '/admin/characters',
  ADMIN_GUILDS: '/admin/guilds',
  ADMIN_LOGS: '/admin/logs',
  
  // Rutas del Armory
  ARMORY: '/armory/:realm/:characterName',
  ARMORY_BASE: '/armory',
  ARMORY_SEARCH: '/armory/search',
  ITEM_TOOLTIP: '/armory/item/:itemId'
};

// Configuración de administración
export const ADMIN_CONFIG = {
  STARTER_PACK: {
    DEFAULT_LEVEL: 1,
    MAX_LEVEL: 80,
    MAX_ITEMS: 50,
    MAX_EQUIPMENT_PIECES: 19,
    DEFAULT_MONEY: { gold: 0, silver: 0, copper: 100 },
    MAX_MONEY: { gold: 999999, silver: 99, copper: 99 }
  },
  PERMISSIONS: {
    VIEW_ADMIN_PANEL: ['admin', 'developer'],
    MANAGE_STARTER_PACK: ['admin', 'developer'],
    MANAGE_USERS: ['admin', 'developer'],
    MANAGE_SERVER: ['developer'],
    VIEW_LOGS: ['admin', 'developer', 'moderator']
  }
};

// Configuración del servidor de desarrollo
export const DEV_CONFIG = {
  API_MOCK_DELAY: 500, // ms
  ENABLE_MOCK_DATA: false,
  LOG_LEVEL: 'debug'
};

// APIs endpoints
export const API_ENDPOINTS = {
  // Endpoints de autenticación
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    REFRESH: '/api/auth/refresh',
    LOGOUT: '/api/auth/logout'
  },
  
  // Endpoints de usuario
  USER: {
    PROFILE: '/api/user/profile',
    CHARACTERS: '/api/user/characters',
    STATS: '/api/user/stats'
  },
  
  STORE: '/store',

  // Endpoints de administración
  ADMIN: {
    STARTER_PACK: {
      GET_CONFIG: '/api/admin/starterpack/config',
      UPDATE_CONFIG: '/api/admin/starterpack/config',
      PREVIEW: '/api/admin/starterpack/preview',
      APPLY_TO_CHARACTER: '/api/admin/starterpack/apply'
    },
     EQUIPMENTS: {
      LIST: '/admin/starterpack/equipments',
      BY_RACE_CLASS: (raceId, classId) => `/admin/starterpack/equipments/${raceId}/${classId}`,
      SAVE: '/admin/starterpack/equipments',
      DELETE: (raceId, classId) => `/admin/starterpack/equipments/${raceId}/${classId}`,
      DUPLICATE: '/admin/starterpack/equipments/duplicate',
      BULK_CREATE: '/admin/starterpack/equipments/bulk-create',
      EXPORT: '/admin/starterpack/equipments/export'
    },
    USERS: {
      LIST: '/api/admin/users',
      GET: '/api/admin/users/:id',
      UPDATE: '/api/admin/users/:id',
      DELETE: '/api/admin/users/:id'
    },
    SERVER: {
      STATUS: '/api/admin/server/status',
      CONFIG: '/api/admin/server/config',
      RESTART: '/api/admin/server/restart'
    }
  },
  
  // Endpoints de personajes
  CHARACTERS: {
    CREATE: '/api/characters/create',
    DELETE: '/api/characters/:guid',
    DETAILS: '/api/characters/:guid'
  }
};