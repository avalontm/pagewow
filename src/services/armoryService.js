// src/services/armoryService.js
import { apiRequest, API_ENDPOINTS } from '../config/api';
import characterService from './characterService';

class ArmoryService {
  async getCharacterArmory(characterName, realm = 'default') {
    try {
      console.log('Getting character armory for:', characterName, realm);
      
      // Primero buscar el personaje
      const searchResults = await this.searchCharacters(characterName, 1);
      
      if (searchResults.length === 0) {
        throw new Error('Personaje no encontrado');
      }
      
      const character = searchResults[0];
      
      // Obtener detalles completos del personaje
      const characterDetails = await characterService.getCharacterDetails(character.guid);
      
      if (!characterDetails.success) {
        throw new Error('Error al obtener detalles del personaje');
      }
      
      return this.formatCharacterData(characterDetails.data, realm);
    } catch (error) {
      console.error('Error fetching character armory:', error);
      
      if (error.response?.status === 404 || error.message.includes('no encontrado')) {
        throw new Error('Personaje no encontrado');
      }
      
      throw new Error(error.message || 'Error al obtener datos del personaje');
    }
  }

async searchCharacters(query, limit = 10) {
  try {
    console.log('Searching characters for:', query);
    
    const response = await apiRequest.get(API_ENDPOINTS.ARMORY.SEARCH, {
      params: { q: query, limit }
    });
    
    // Devolver la respuesta completa tal como viene del backend
    if (response.data && response.data.success) {
      return response.data; 
    }
    
    // Si no hay éxito, devolver formato consistente
    return {
      success: false,
      data: [],
      total: 0,
      query: query
    };
    
  } catch (error) {
    console.error('Error searching characters:', error);
    
    // Devolver formato consistente en caso de error
    return {
      success: false,
      data: [],
      total: 0,
      query: query,
      error: error.message
    };
  }
}

  async getCharacterDetails(characterId) {
    try {
      const response = await apiRequest.get(API_ENDPOINTS.ARMORY.CHARACTER(characterId));
      
      if (response.data && response.data.success) {
        return {
          success: true,
          data: this.formatCharacterData(response.data.data)
        };
      }
      
      return {
        success: false,
        error: 'No se pudieron obtener los detalles del personaje'
      };
    } catch (error) {
      console.error('Error fetching character details:', error);
      return {
        success: false,
        error: error.message || 'Error al obtener detalles del personaje'
      };
    }
  }

  formatCharacterData(rawData, realm = 'default') {
    console.log('Formatting character data:', rawData);
    
    return {
      id: rawData.guid || rawData.id,
      name: rawData.name || rawData.character_name,
      realm: realm,
      level: rawData.level || rawData.Level || 1,
      class: rawData.class_name || rawData.class || rawData.Class || 'Unknown',
      race: rawData.race_name || rawData.race || rawData.Race || 'Unknown',
      faction: this.determineFaction(rawData.race_name || rawData.race || rawData.Race),
      guild: rawData.guild_name || rawData.guild,
      guildRank: rawData.guild_rank || rawData.guildRank || 'Member',
      achievementPoints: rawData.achievement_points || rawData.achievementPoints || 0,
      honorableKills: rawData.totalKills || rawData.honorable_kills || rawData.honorableKills || 0,
      arena2v2Rating: rawData.arena_2v2_rating || rawData.arena2v2Rating || null,
      arena3v3Rating: rawData.arena_3v3_rating || rawData.arena3v3Rating || null,
      experience: rawData.xp || rawData.experience || rawData.Experience || 0,
      money: rawData.money || rawData.Money || 0,
      online: rawData.online === 1 || rawData.online === true || rawData.Online === 1,
      totalPlayTime: rawData.totaltime || rawData.total_play_time || 0,
      levelPlayTime: rawData.level_play_time || 0,
      lastLogin: rawData.last_login || rawData.logout_time,
      stats: this.formatStats(rawData),
      equipment: this.formatEquipment(rawData.equipment || {}),
      avatar: this.generateAvatarUrl(rawData.name || rawData.character_name, realm),
      model3d: this.generateModelUrl(rawData.name || rawData.character_name, realm)
    };
  }

  formatStats(rawData) {
    const level = rawData.level || rawData.Level || 1;
    const characterClass = rawData.class || rawData.character_class || rawData.Class || 'Warrior';
    
    const baseMultiplier = Math.max(1, level / 80);
    
    return {
      strength: Math.floor((characterClass === 'Warrior' || characterClass === 'Death Knight' ? 500 : 200) * baseMultiplier),
      agility: Math.floor((characterClass === 'Rogue' || characterClass === 'Hunter' ? 500 : 200) * baseMultiplier),
      stamina: Math.floor(400 * baseMultiplier),
      intellect: Math.floor((characterClass === 'Mage' || characterClass === 'Priest' || characterClass === 'Warlock' ? 500 : 100) * baseMultiplier),
      spirit: Math.floor(200 * baseMultiplier),
      
      armor: Math.floor(5000 * baseMultiplier),
      damage: `${Math.floor(200 * baseMultiplier)}-${Math.floor(400 * baseMultiplier)}`,
      attackPower: Math.floor(1000 * baseMultiplier),
      critChance: Math.min(50, 15 + (level / 5)),
      hitRating: Math.floor(100 * baseMultiplier),
      expertiseRating: Math.floor(80 * baseMultiplier),
      resilience: Math.floor(50 * baseMultiplier),
      
      health: Math.floor(2000 * baseMultiplier),
      mana: Math.floor(1500 * baseMultiplier)
    };
  }

  formatEquipment(rawEquipment) {
    const slots = [
      'head', 'neck', 'shoulder', 'back', 'chest', 'wrist',
      'hands', 'waist', 'legs', 'feet', 'finger1', 'finger2',
      'trinket1', 'trinket2', 'mainHand', 'offHand'
    ];

    const equipment = {};
    
    slots.forEach(slot => {
      if (rawEquipment[slot]) {
        equipment[slot] = this.formatItem(rawEquipment[slot]);
      } else {
        equipment[slot] = this.generateMockItem(slot);
      }
    });

    return equipment;
  }

  generateMockItem(slot) {
    const itemNames = {
      head: 'Helm of Valor',
      neck: 'Amulet of Power',
      shoulder: 'Shoulderpads of Might',
      back: 'Cloak of Shadows',
      chest: 'Breastplate of Honor',
      wrist: 'Bracers of Strength',
      hands: 'Gauntlets of Glory',
      waist: 'Belt of Champions',
      legs: 'Leggings of the Hero',
      feet: 'Boots of Swiftness',
      finger1: 'Ring of Power',
      finger2: 'Band of Wisdom',
      trinket1: 'Medallion of Courage',
      trinket2: 'Talisman of Might',
      mainHand: 'Sword of Destiny',
      offHand: 'Shield of Protection'
    };

    const qualities = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    
    return {
      id: Math.floor(Math.random() * 100000),
      name: itemNames[slot] || 'Unknown Item',
      quality: qualities[Math.floor(Math.random() * qualities.length)],
      itemLevel: Math.floor(Math.random() * 50) + 200,
      icon: `inv_${slot}_01`,
      enchant: Math.random() > 0.5 ? 'Superior Enchantment' : null,
      gems: Math.random() > 0.7 ? ['Perfect Ruby', 'Perfect Sapphire'] : []
    };
  }

  formatItem(rawItem) {
    return {
      id: rawItem.id || rawItem.item_id,
      name: rawItem.name || rawItem.item_name || 'Unknown Item',
      quality: rawItem.quality || rawItem.Quality || 'common',
      itemLevel: rawItem.item_level || rawItem.ItemLevel || 1,
      icon: rawItem.icon || rawItem.Icon || 'inv_misc_questionmark',
      enchant: rawItem.enchant || rawItem.Enchant,
      gems: rawItem.gems || rawItem.Gems || [],
      tooltip: rawItem.tooltip || rawItem.Tooltip
    };
  }

  determineFaction(race) {
    const allianceRaces = ['Human', 'Dwarf', 'Night Elf', 'Gnome', 'Draenei', 'Worgen'];
    const hordeRaces = ['Orc', 'Undead', 'Tauren', 'Troll', 'Blood Elf', 'Goblin'];
    
    if (allianceRaces.includes(race)) return 'Alliance';
    if (hordeRaces.includes(race)) return 'Horde';
    return 'Unknown';
  }

  generateAvatarUrl(characterName, realm) {
    return `/api/character-avatar/${realm}/${characterName}`;
  }

  generateModelUrl(characterName, realm) {
    return `/api/character-model/${realm}/${characterName}`;
  }

  calculateGearScore(equipment) {
    if (!equipment) return 0;
    
    let totalScore = 0;
    let itemCount = 0;
    
    Object.values(equipment).forEach(item => {
      if (item && item.itemLevel) {
        totalScore += item.itemLevel;
        itemCount++;
      }
    });
    
    return itemCount > 0 ? Math.round(totalScore / itemCount) : 0;
  }

  getItemQualityColor(quality) {
    const colors = {
      'poor': '#9ca3af',
      'common': '#ffffff',
      'uncommon': '#1eff00',
      'rare': '#0070dd',
      'epic': '#a335ee',
      'legendary': '#ff8000',
      'artifact': '#e6cc80',
      'heirloom': '#0cf'
    };
    return colors[quality] || colors.common;
  }

  formatPlayTime(seconds) {
    if (!seconds) return '0 horas';
    
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (days > 0) {
      return `${days}d ${hours}h`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  }
}

// Crear instancia del servicio
export const armoryService = new ArmoryService();
export default armoryService;