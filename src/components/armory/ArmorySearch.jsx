// src/components/armory/ArmorySearch.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { armoryService } from '../../services/armoryService';

const ArmorySearch = ({ className = '' }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef(null);

  // Cerrar resultados cuando se hace click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Búsqueda con debounce
  useEffect(() => {
    const searchDebounce = setTimeout(() => {
      if (query.length >= 2) {
        performSearch();
      } else {
        setResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(searchDebounce);
  }, [query]);

  const performSearch = async () => {
    setIsLoading(true);
    try {
      // La respuesta completa es { success: true, data: [...], total: X }
      const response = await armoryService.searchCharacters(query);
      
      // Acceder a response.data (que contiene el array de personajes)
      const searchResults = response.data || [];
      setResults(searchResults);
      setShowResults(true);
      
    } catch (error) {
      console.error('Error searching characters:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCharacterSelect = (character) => {
    setQuery('');
    setShowResults(false);
    
    // Usar el realm por defecto (ajusta según tu configuración)
    const realm = 'default'; // O character.realm si está disponible en los datos
    navigate(`/armory/${realm}/${character.name}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && results.length > 0) {
      handleCharacterSelect(results[0]);
    }
  };

  const getClassColor = (className) => {
    const colors = {
      'Death Knight': 'text-red-400',
      'Demon Hunter': 'text-purple-400',
      'Druid': 'text-orange-400',
      'Hunter': 'text-green-400',
      'Mage': 'text-cyan-400',
      'Paladin': 'text-pink-400',
      'Priest': 'text-white',
      'Rogue': 'text-yellow-300',
      'Shaman': 'text-blue-400',
      'Warlock': 'text-purple-300',
      'Warrior': 'text-yellow-400'
    };
    return colors[className] || 'text-gray-400';
  };

  return (
    <div className={`relative ${className}`} ref={searchRef}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar personaje..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-gray-800/70 backdrop-blur-sm border border-gray-600 rounded-lg px-4 py-2 pr-10 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
            ) : (
              <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
          </div>
        </div>
      </form>

      {/* Resultados de búsqueda */}
      {showResults && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-gray-800/95 backdrop-blur-sm border border-gray-600 rounded-lg shadow-xl max-h-96 overflow-y-auto">
          {results.map((character, index) => (
            <div
              key={`${character.guid}-${character.name}-${index}`}
              className="px-4 py-3 hover:bg-gray-700/50 cursor-pointer border-b border-gray-700 last:border-b-0 transition-colors"
              onClick={() => handleCharacterSelect(character)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-700 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-gray-300">
                      {character.level}
                    </span>
                  </div>
                  <div>
                    <div className="text-white font-medium">{character.name}</div>
                    <div className="text-sm text-gray-400">
                      {/* Mostrar facción en lugar del realm (que no está en los datos) */}
                      {character.faction}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-medium ${getClassColor(character.class_name)}`}>
                    {character.class_name}
                  </div>
                  <div className="text-xs text-gray-400">{character.race_name}</div>
                  {character.guild_name && character.guild_name.trim() !== '' && (
                    <div className="text-xs text-blue-400">&lt;{character.guild_name}&gt;</div>
                  )}
                </div>
              </div>
              
              {/* Información adicional */}
              <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                <span>Nivel {character.level}</span>
                {character.online === 1 && (
                  <span className="text-green-400">🟢 En línea</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sin resultados */}
      {showResults && results.length === 0 && !isLoading && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-gray-800/95 backdrop-blur-sm border border-gray-600 rounded-lg shadow-xl p-4">
          <div className="text-center text-gray-400">
            No se encontraron personajes para "{query}"
          </div>
        </div>
      )}
    </div>
  );
};

export default ArmorySearch;