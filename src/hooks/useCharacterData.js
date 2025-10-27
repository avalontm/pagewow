// src/hooks/useCharacterData.js
import { useState, useEffect } from 'react';
import armoryService from '../services/armoryService';

export const useCharacterData = (characterName, realm) => {
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  useEffect(() => {
    if (characterName && realm) {
      loadCharacterData();
    }
  }, [characterName, realm]);

  const loadCharacterData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Loading character data for:', characterName, realm);
      
      const data = await armoryService.getCharacterArmory(characterName, realm);
      setCharacter(data);
      setLastUpdate(new Date());
      
      console.log('Character data loaded successfully:', data);
    } catch (err) {
      console.error('Error loading character:', err);
      setError(err.message || 'Error al cargar el personaje');
      setCharacter(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshCharacterData = () => {
    loadCharacterData();
  };

  // Calcular estadísticas adicionales
  const getCharacterStats = () => {
    if (!character) return null;
    
    return {
      gearScore: armoryService.calculateGearScore(character.equipment),
      playTimeFormatted: armoryService.formatPlayTime(character.totalPlayTime),
      isOnline: character.online,
      faction: character.faction,
      hasGuild: !!character.guild
    };
  };

  return {
    character,
    loading,
    error,
    lastUpdate,
    refreshCharacterData,
    characterStats: getCharacterStats()
  };
};