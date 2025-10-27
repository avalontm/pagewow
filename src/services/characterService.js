// src/services/characterService.js
import { apiRequest, API_ENDPOINTS } from '../config/api';

class CharacterService {
  async createCharacter(characterData) {
    try {
      console.log('Creating character with data:', characterData);
      
      const response = await apiRequest.post(API_ENDPOINTS.CHARACTERS.CREATE, characterData);
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message || 'Character created successfully'
        };
      } else {
        throw new Error(response.data.message || 'Failed to create character');
      }
    } catch (error) {
      console.error('Create character service error:', error);
      
      // Handle validation errors specifically
      if (error.response?.status === 400) {
        const errorData = error.response.data;
        
        if (errorData.errors && Array.isArray(errorData.errors)) {
          const detailedErrors = errorData.errors.join('\n• ');
          throw new Error(`Validation errors:\n• ${detailedErrors}`);
        } else if (errorData.message) {
          throw new Error(errorData.message);
        } else {
          throw new Error('Character data validation error');
        }
      }
      
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

  async getMyCharacters() {
    try {
      console.log('=== CHARACTER SERVICE DEBUG ===');
      console.log('Calling API endpoint for my characters...');
      
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.MY_CHARACTERS);
      
      console.log('API Response received:', {
        status: response.status,
        success: response.data?.success,
        dataCount: response.data?.data?.length || 0,
        hasData: !!response.data?.data
      });
      
      if (response.data.success) {
        const characters = response.data.data || [];
        
        // Validate that each character has required fields
        console.log('Validating character data...');
        const validatedCharacters = characters.map((char, index) => {
          console.log(`Character ${index + 1} validation:`, {
            name: char.name,
            guid: char.guid,
            race_name: char.race_name,
            class_name: char.class_name,
            level: char.level,
            hasRequiredFields: !!(char.guid && char.name && char.race_name && char.class_name)
          });
          
          // If critical fields are missing, log error but don't break the array
          if (!char.guid || !char.name || !char.race_name || !char.class_name) {
            console.error(`Character ${char.name || 'Unknown'} missing critical fields:`, {
              missingGuid: !char.guid,
              missingName: !char.name,
              missingRaceName: !char.race_name,
              missingClassName: !char.class_name
            });
          }
          
          return char;
        });
        
        console.log('Character service returning:', {
          totalCharacters: validatedCharacters.length,
          firstCharacterSample: validatedCharacters.length > 0 ? {
            name: validatedCharacters[0].name,
            guid: validatedCharacters[0].guid,
            race_name: validatedCharacters[0].race_name,
            class_name: validatedCharacters[0].class_name
          } : null
        });
        console.log('=== END CHARACTER SERVICE DEBUG ===');
        
        return {
          success: true,
          data: validatedCharacters
        };
      } else {
        throw new Error(response.data.message || 'Failed to get characters');
      }
    } catch (error) {
      console.error('Get characters service error:', error);
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
      
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

  async getCharacterDetails(characterId) {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.DETAILS(characterId));
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data
        };
      } else {
        throw new Error(response.data.message || 'Failed to get character details');
      }
    } catch (error) {
      console.error('Get character details service error:', error);
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

async deleteCharacter(characterId) {
  try {
    console.log('Deleting character with ID:', characterId);

    const response = await apiRequest.delete(API_ENDPOINTS.CHARACTERS.DELETE(characterId));
    console.log('Delete character API response:', response.data);
    
    if (response.data.success) {
      return {
        success: true,
        message: response.data.message || 'Character deleted successfully',
        characterId: characterId,
        characterName: response.data.characterName,
        cleanup: response.data.cleanup 
      };
    } else {
      // Server responded but indicated failure
      return {
        success: false,
        message: response.data.message || 'Failed to delete character',
        characterId: characterId
      };
    }
  } catch (error) {
    console.error('Delete character service error:', error);
    
    // Instead of throwing, return an error response object
    if (error.response && error.response.data) {
      // Server returned an error response with data
      console.log('Server error response:', error.response.data);
      
      return {
        success: false,
        message: error.response.data.message || 'Error del servidor',
        characterId: characterId,
        statusCode: error.response.status
      };
    } else if (error.request) {
      // Network error
      return {
        success: false,
        message: 'Error de conexión. Verifica tu conexión a internet.',
        characterId: characterId
      };
    } else {
      // Other error
      return {
        success: false,
        message: error.message || 'Error inesperado',
        characterId: characterId
      };
    }
  }
}

  async searchCharacters(query, limit = 20) {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.SEARCH, {
        params: { q: query, limit }
      });
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data || []
        };
      } else {
        throw new Error(response.data.message || 'Failed to search characters');
      }
    } catch (error) {
      console.error('Search characters service error:', error);
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

  async checkNameAvailability(name) {
    try {
      console.log('Checking name availability for:', name);
    
      const response = await apiRequest.post(API_ENDPOINTS.CHARACTERS.CHECK_NAME, { name });
      
      return {
        success: response.data.success,
        available: response.data.available,
        name: response.data.name,
        message: response.data.message || (response.data.available ? 'Name is available' : 'Name is not available')
      };
    } catch (error) {
      console.error('Check name availability service error:', error);
      return {
        success: false,
        available: false,
        message: error.response?.data?.message || 'Error checking name availability'
      };
    }
  }

  async getRaces() {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.RACES);
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data || []
        };
      } else {
        throw new Error(response.data.message || 'Failed to get races');
      }
    } catch (error) {
      console.error('Get races service error:', error);
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

  async getClasses(raceId = null) {
    try {
      const params = raceId ? { raceId } : {};

      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.CLASSES, { params });
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data || []
        };
      } else {
        throw new Error(response.data.message || 'Failed to get classes');
      }
    } catch (error) {
      console.error('Get classes service error:', error);
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

  async getRaceClassCombinations() {
    try {
      const response = await apiRequest.get('/characters/race-class-combinations');
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data || {}
        };
      } else {
        throw new Error(response.data.message || 'Failed to get race-class combinations');
      }
    } catch (error) {
      console.error('Get race-class combinations service error:', error);
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

  async validateRaceClass(raceId, classId) {
    try {
      const response = await apiRequest.post('/characters/validate-race-class', {
        raceId,
        classId
      });
      
      return {
        success: response.data.success,
        valid: response.data.valid,
        raceId: response.data.raceId,
        classId: response.data.classId
      };
    } catch (error) {
      console.error('Validate race-class service error:', error);
      return {
        success: false,
        valid: false,
        message: error.response?.data?.message || 'Error validating race-class combination'
      };
    }
  }

  async getOnlineCharacters() {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.CHARACTERS.ONLINE);
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
          count: response.data.count || 0
        };
      } else {
        throw new Error(response.data.message || 'Failed to get online characters');
      }
    } catch (error) {
      console.error('Get online characters service error:', error);
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

  async getCharacterRankings(limit = 100, offset = 0, classFilter = null) {
    try {
      const params = { limit, offset };
      if (classFilter) params.class = classFilter;
      
      const response = await apiRequest.get('/characters/rankings', { params });
      
      if (response.data.success) {
        return {
          success: true,
          data: response.data.data || [],
          pagination: response.data.pagination
        };
      } else {
        throw new Error(response.data.message || 'Failed to get character rankings');
      }
    } catch (error) {
      console.error('Get character rankings service error:', error);
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  }

  formatCharacterName(name) {
    if (!name) return '';
    const trimmed = name.trim();
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  }

  validateCharacterName(name) {
    const errors = [];
    
    if (!name) {
      errors.push('Name is required');
      return { isValid: false, errors };
    }

    const trimmed = name.trim();
    
    if (trimmed.length < 2) {
      errors.push('Name must be at least 2 characters long');
    }
    
    if (trimmed.length > 12) {
      errors.push('Name cannot be more than 12 characters long');
    }
    
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ]+$/;
    if (!nameRegex.test(trimmed)) {
      errors.push('Name can only contain letters');
    }
    
    const expectedName = this.formatCharacterName(trimmed);
    if (trimmed !== expectedName) {
      errors.push(`Name should be "${expectedName}" (first letter uppercase, rest lowercase)`);
    }
    
    const forbiddenNames = [
      'admin', 'gm', 'gamemaster', 'administrator', 'moderator', 'mod',
      'blizzard', 'wow', 'warcraft', 'alliance', 'horde', 'server', 'bot',
      'test', 'null', 'undefined', 'anonymous', 'guest', 'player'
    ];
    
    if (forbiddenNames.includes(trimmed.toLowerCase())) {
      errors.push('This name is not allowed');
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      formattedName: expectedName
    };
  }

  getClassColor(classIdOrName) {
    const classColors = {
      1: '#C79C6E', // Warrior
      2: '#F58CBA', // Paladin
      3: '#ABD473', // Hunter
      4: '#FFF569', // Rogue
      5: '#FFFFFF', // Priest
      6: '#C41F3B', // Death Knight
      7: '#0070DE', // Shaman
      8: '#69CCF0', // Mage
      9: '#9482C9', // Warlock
      11: '#FF7D0A', // Druid
      
      'warrior': '#C79C6E',
      'paladin': '#F58CBA',
      'hunter': '#ABD473',
      'rogue': '#FFF569',
      'priest': '#FFFFFF',
      'death knight': '#C41F3B',
      'shaman': '#0070DE',
      'mage': '#69CCF0',
      'warlock': '#9482C9',
      'druid': '#FF7D0A'
    };
    
    return classColors[classIdOrName] || classColors[String(classIdOrName).toLowerCase()] || '#FFFFFF';
  }

  formatMoney(copper) {
    if (!copper || copper === 0) return '0c';
    
    const gold = Math.floor(copper / 10000);
    const silver = Math.floor((copper % 10000) / 100);
    const copperLeft = copper % 100;
    
    let result = '';
    if (gold > 0) result += `${gold}g `;
    if (silver > 0) result += `${silver}s `;
    if (copperLeft > 0 || result === '') result += `${copperLeft}c`;
    
    return result.trim();
  }

  formatPlayTime(seconds) {
    if (!seconds || seconds === 0) return '0 minutes';
    
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    let result = '';
    if (days > 0) result += `${days}d `;
    if (hours > 0) result += `${hours}h `;
    if (minutes > 0) result += `${minutes}m`;
    
    return result.trim() || '0 minutes';
  }
}

export const characterService = new CharacterService();
export default characterService;