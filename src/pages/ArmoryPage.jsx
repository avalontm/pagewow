import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, API_ENDPOINTS } from '../config/api';
import '../styles/armory.css';

// Componente principal del Armory
const ArmoryPage = () => {
  const { characterName, realm } = useParams();
  const navigate = useNavigate();
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('equipment');
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCharacterData();
  }, [characterName, realm]);

  const loadCharacterData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Loading armory data for:', { characterName, realm });
      
      // Llamar a la API del armory
      const response = await api.get(API_ENDPOINTS.ARMORY.CHARACTER(characterName, realm));
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to load character data');
      }

      console.log('Armory data received:', response.data);
      setCharacter(response.data.character);
      
    } catch (err) {
      console.error('Error loading character:', err);
      const errorMessage = err.message || 'No se pudo cargar la información del personaje';
      setError(errorMessage);
      
      // Si es un error 404, mostrar mensaje específico
      if (err.status === 404) {
        setError(`El personaje "${characterName}" no fue encontrado en el reino "${realm}"`);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white">Cargando personaje...</p>
          <p className="text-gray-400 text-sm mt-2">{characterName} - {realm}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-center bg-gray-800 p-8 rounded-lg max-w-md">
          <div className="text-red-400 text-6xl mb-4">⚠️</div>
          <p className="text-red-400 mb-4 text-lg">{error}</p>
          <div className="space-y-3">
            <button 
              onClick={() => loadCharacterData()}
              className="block w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Reintentar
            </button>
            <button 
              onClick={() => navigate('/rankings')}
              className="block w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
            >
              Volver a Rankings
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!character) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
        <div className="text-center">
          <p className="text-gray-400">No hay datos del personaje</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center space-x-2 text-gray-400 hover:text-white transition-colors"
        >
          <span>←</span>
          <span>Volver</span>
        </button>

        {/* Character Header */}
        <CharacterHeader character={character} />
        
        {/* Navigation Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-gray-800/70 backdrop-blur-sm rounded-lg p-1 border border-gray-700">
            <div className="flex space-x-1">
              {[
                { id: 'equipment', label: 'Equipamiento' },
                { id: 'stats', label: 'Estadísticas' },
                { id: 'pvp', label: 'JcJ' },
                { id: 'achievements', label: 'Logros' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-2 rounded-md transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Character Model */}
          <div className="lg:col-span-1">
            <CharacterModel character={character} />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {activeTab === 'equipment' && <EquipmentTab character={character} />}
            {activeTab === 'stats' && <StatsTab character={character} />}
            {activeTab === 'pvp' && <PvPTab character={character} />}
            {activeTab === 'achievements' && <AchievementsTab character={character} />}
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente del Header del Personaje
const CharacterHeader = ({ character }) => {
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

  const getFactionColor = (faction) => {
    return faction === 'Alliance' ? 'text-blue-400' : 'text-red-400';
  };

  return (
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 mb-8 border border-gray-700">
      <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6">
        {/* Character Avatar */}
        <div className="relative">
          <div className="w-24 h-24 lg:w-32 lg:h-32 bg-gray-700 rounded-lg overflow-hidden border-2 border-gray-600">
            {character.avatar ? (
              <img 
                src={character.avatar} 
                alt={character.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextElementSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div className="w-full h-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center">
              <span className="text-2xl lg:text-3xl font-bold text-gray-300">
                {character.name?.charAt(0) || '?'}
              </span>
            </div>
          </div>
          {/* Level Badge */}
          <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-sm font-bold rounded-full w-8 h-8 flex items-center justify-center border-2 border-gray-800">
            {character.level || '?'}
          </div>
        </div>

        {/* Character Info */}
        <div className="flex-1 text-center lg:text-left">
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
            {character.name || 'Nombre no disponible'}
          </h1>
          <div className="space-y-1 mb-4">
            <p className={`text-lg lg:text-xl font-semibold ${getClassColor(character.className)}`}>
            Nivel {character.level || '?'} {character.raceName || 'Raza'} {character.className || 'Clase'}
            </p>
            <p className={`text-base ${getFactionColor(character.faction)}`}>
              {character.faction || 'Facción'} - {character.realm || 'Reino'}
            </p>
            {character.guild && (
              <p className="text-blue-400">
                &lt;{character.guild.name}&gt; {character.guild.rank && `- ${character.guild.rank}`}
              </p>
            )}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="bg-gray-700/50 rounded-lg p-3">
              <div className="text-gray-400">Puntos de Logro</div>
              <div className="text-white font-bold">{character.achievementPoints?.toLocaleString() || '0'}</div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-3">
              <div className="text-gray-400">Muertes Honorables</div>
              <div className="text-white font-bold">{character.honorableKills?.toLocaleString() || '0'}</div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-3">
              <div className="text-gray-400">Arena 2v2</div>
              <div className="text-yellow-400 font-bold">{character.arena2v2Rating || 'Sin clasificar'}</div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-3">
              <div className="text-gray-400">Arena 3v3</div>
              <div className="text-yellow-400 font-bold">{character.arena3v3Rating || 'Sin clasificar'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CharacterModel = ({ character }) => {
  return (
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-4">Vista del Personaje</h3>
      
      <div className="relative bg-gradient-to-b from-gray-700 to-gray-900 rounded-lg aspect-square mb-4 overflow-hidden">
        {character.model3d ? (
          <div className="absolute inset-0">
            {/* Aquí irá el modelo 3D cuando esté implementado */}
            <div className="w-full h-full bg-gradient-to-br from-blue-900/30 to-purple-900/30 flex items-center justify-center">
              <div className="text-center">
                <div className="w-32 h-32 bg-gray-600 rounded-full mb-4 mx-auto flex items-center justify-center">
                  <span className="text-4xl font-bold text-gray-300">{character.name?.charAt(0)}</span>
                </div>
                <p className="text-gray-400 text-sm">Modelo 3D</p>
                <p className="text-gray-500 text-xs mt-1">Próximamente</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-full bg-gradient-to-br from-blue-900/30 to-purple-900/30 flex items-center justify-center">
              <div className="text-center">
                <div className="w-32 h-32 bg-gray-600 rounded-full mb-4 mx-auto flex items-center justify-center">
                  <span className="text-4xl font-bold text-gray-300">{character.name?.charAt(0)}</span>
                </div>
                <p className="text-gray-400 text-sm">Vista 3D del Personaje</p>
                <p className="text-gray-500 text-xs mt-1">(No disponible)</p>
              </div>
            </div>
          </div>
        )}
        
        <div className="absolute bottom-4 left-4 right-4 flex justify-center space-x-2">
          <button className="bg-gray-800/80 hover:bg-gray-700/80 text-white p-2 rounded-lg backdrop-blur-sm border border-gray-600 transition-colors">
            🔄
          </button>
          <button className="bg-gray-800/80 hover:bg-gray-700/80 text-white p-2 rounded-lg backdrop-blur-sm border border-gray-600 transition-colors">
            📷
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">
          Ver Modelo 3D Completo
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg text-sm transition-colors">
            Sin Casco
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg text-sm transition-colors">
            Sin Capa
          </button>
        </div>
      </div>
    </div>
  );
};

// Componente de Equipamiento actualizado para datos reales
const EquipmentTab = ({ character }) => {
  const equipment = character?.equipment || {};

  const getItemQualityColor = (quality) => {
    const colors = {
      'poor': 'text-gray-500 border-gray-500',
      'common': 'text-white border-gray-400',
      'uncommon': 'text-green-400 border-green-400',
      'rare': 'text-blue-400 border-blue-400',
      'epic': 'text-purple-400 border-purple-400',
      'legendary': 'text-orange-400 border-orange-400',
      'artifact': 'text-orange-600 border-orange-600',
      'heirloom': 'text-yellow-600 border-yellow-600'
    };
    return colors[quality] || colors.common;
  };

  const ItemSlot = ({ slot, item, position }) => {
    if (!item) {
      return (
        <div className={`bg-gray-700/50 rounded-lg p-3 border-2 border-dashed border-gray-600 aspect-square flex items-center justify-center ${position || ''}`}>
          <span className="text-gray-500 text-xs text-center">{slot}</span>
        </div>
      );
    }

    return (
      <div className={`bg-gray-800 rounded-lg p-3 border-2 ${getItemQualityColor(item.quality)} hover:bg-gray-700 transition-colors cursor-pointer group relative ${position || ''}`}>
        <div className="aspect-square bg-gray-700 rounded mb-2 flex items-center justify-center overflow-hidden">
          {item.icon ? (
            <img 
              src={`https://wow.zamimg.com/images/wow/icons/medium/${item.icon}.jpg`}
              alt={item.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'flex';
              }}
            />
          ) : null}
          <div className="w-full h-full bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center">
            <span className="text-xs font-mono text-gray-400">{item.name?.substring(0, 3)}</span>
          </div>
        </div>
        
        {/* Tooltip on hover */}
        <div className="opacity-0 group-hover:opacity-100 absolute z-10 bg-gray-900 border border-gray-600 rounded-lg p-3 shadow-xl transition-opacity pointer-events-none max-w-xs left-full ml-2 top-0">
          <div className={`font-bold mb-1 ${getItemQualityColor(item.quality).split(' ')[0]}`}>
            {item.name || 'Item sin nombre'}
          </div>
          <div className="text-gray-400 text-sm mb-2">
            Nivel de objeto {item.itemLevel || 'N/A'}
          </div>
          {item.enchant && (
            <div className="text-green-400 text-sm">
              Encantamiento: {item.enchant}
            </div>
          )}
          {item.gems && item.gems.length > 0 && (
            <div className="mt-2">
              {item.gems.map((gem, idx) => (
                <div key={idx} className="text-blue-400 text-sm">
                  💎 {gem}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
      <h3 className="text-xl font-bold text-white mb-6">Equipamiento</h3>
      
      {/* Equipment Layout */}
      <div className="grid grid-cols-3 gap-4 max-w-md mx-auto relative">
        {/* Left Column */}
        <div className="space-y-4">
          <ItemSlot slot="Cabeza" item={equipment.head} />
          <ItemSlot slot="Cuello" item={equipment.neck} />
          <ItemSlot slot="Hombros" item={equipment.shoulder} />
          <ItemSlot slot="Espalda" item={equipment.back} />
          <ItemSlot slot="Pecho" item={equipment.chest} />
        </div>

        {/* Middle Column */}
        <div className="space-y-4">
          <ItemSlot slot="Muñecas" item={equipment.wrist} />
          <div className="aspect-square bg-gradient-to-br from-gray-700 to-gray-900 rounded-lg flex items-center justify-center">
            <span className="text-2xl font-bold text-gray-400">{character?.name?.charAt(0)}</span>
          </div>
          <ItemSlot slot="Cintura" item={equipment.waist} />
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <ItemSlot slot="Manos" item={equipment.hands} />
          <ItemSlot slot="Piernas" item={equipment.legs} />
          <ItemSlot slot="Pies" item={equipment.feet} />
          <ItemSlot slot="Anillo 1" item={equipment.finger1} />
          <ItemSlot slot="Anillo 2" item={equipment.finger2} />
        </div>
      </div>

      {/* Bottom Row - Weapons and Trinkets */}
      <div className="grid grid-cols-4 gap-4 mt-6 max-w-lg mx-auto">
        <ItemSlot slot="Mano Principal" item={equipment.mainHand} />
        <ItemSlot slot="Mano Secundaria" item={equipment.offHand} />
        <ItemSlot slot="Abalorio 1" item={equipment.trinket1} />
        <ItemSlot slot="Abalorio 2" item={equipment.trinket2} />
      </div>

      {/* Equipment Summary */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-gray-400">Nivel de Objeto Promedio</div>
          <div className="text-white font-bold">{character?.avgItemLevel || 'N/A'}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-gray-400">Piezas Equipadas</div>
          <div className="text-blue-400 font-bold">{character?.equippedItems || 'N/A'}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-gray-400">Gemas Totales</div>
          <div className="text-purple-400 font-bold">{character?.totalGems || '0'}</div>
        </div>
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="text-gray-400">Encantamientos</div>
          <div className="text-green-400 font-bold">{character?.totalEnchants || '0'}</div>
        </div>
      </div>
    </div>
  );
};

// Los demás componentes (StatsTab, PvPTab, AchievementsTab) se mantienen igual
// pero ahora trabajarán con datos reales de la API

const StatsTab = ({ character }) => {
  const stats = character?.stats || {};

  const StatRow = ({ label, value, color = 'text-white' }) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-700/50">
      <span className="text-gray-300">{label}</span>
      <span className={`font-bold ${color}`}>{value || 'N/A'}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Primary Stats */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-4">Atributos Principales</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <StatRow label="Fuerza" value={stats.strength?.toLocaleString()} color="text-red-400" />
            <StatRow label="Agilidad" value={stats.agility?.toLocaleString()} color="text-green-400" />
            <StatRow label="Resistencia" value={stats.stamina?.toLocaleString()} color="text-yellow-400" />
            <StatRow label="Intelecto" value={stats.intellect?.toLocaleString()} color="text-blue-400" />
            <StatRow label="Espíritu" value={stats.spirit?.toLocaleString()} color="text-cyan-400" />
          </div>
          <div>
            <StatRow label="Armadura" value={stats.armor?.toLocaleString()} />
            <StatRow label="Daño" value={stats.damage} />
            <StatRow label="Poder de Ataque" value={stats.attackPower?.toLocaleString()} />
            <StatRow label="Probabilidad de Crítico" value={stats.critChance ? `${stats.critChance}%` : 'N/A'} color="text-orange-400" />
          </div>
        </div>
      </div>

      {/* Combat Stats */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-4">Estadísticas de Combate</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <StatRow label="Índice de Acierto" value={stats.hitRating} />
            <StatRow label="Índice de Pericia" value={stats.expertiseRating} />
            <StatRow label="Índice de Celeridad" value={stats.hasteRating} />
          </div>
          <div>
            <StatRow label="Temple" value={stats.resilience} color="text-purple-400" />
            <StatRow label="Penetración de Armadura" value={stats.armorPenetration} />
            <StatRow label="Poder con Hechizos" value={stats.spellPower} color="text-blue-300" />
          </div>
        </div>
      </div>
    </div>
  );
};

const PvPTab = ({ character }) => {
  const pvp = character?.pvp || {};

  return (
    <div className="space-y-6">
      {/* Arena Ratings */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-4">Clasificaciones de Arena</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="text-center">
              <h4 className="text-lg font-bold text-white">Arena 2vs2</h4>
              <div className="text-3xl font-bold text-yellow-400 my-2">
                {pvp.arena2v2Rating || 'Sin clasificar'}
              </div>
              <div className="text-gray-400">Temporada Actual</div>
              {pvp.arena2v2Games && (
                <div className="text-sm text-gray-300 mt-2">
                  {pvp.arena2v2Wins || 0}W - {(pvp.arena2v2Games - pvp.arena2v2Wins) || 0}L
                </div>
              )}
            </div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4">
            <div className="text-center">
              <h4 className="text-lg font-bold text-white">Arena 3vs3</h4>
              <div className="text-3xl font-bold text-yellow-400 my-2">
                {pvp.arena3v3Rating || 'Sin clasificar'}
              </div>
              <div className="text-gray-400">Temporada Actual</div>
              {pvp.arena3v3Games && (
                <div className="text-sm text-gray-300 mt-2">
                  {pvp.arena3v3Wins || 0}W - {(pvp.arena3v3Games - pvp.arena3v3Wins) || 0}L
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PvP Stats */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-4">Estadísticas JcJ</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-gray-700/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-red-400">{pvp.honorableKills?.toLocaleString() || '0'}</div>
            <div className="text-gray-400 text-sm">Muertes Honorables</div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-purple-400">{character?.stats?.resilience || '0'}</div>
            <div className="text-gray-400 text-sm">Temple</div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-yellow-400">{pvp.honorPoints?.toLocaleString() || '0'}</div>
            <div className="text-gray-400 text-sm">Puntos de Honor</div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-blue-400">{pvp.arenaPoints?.toLocaleString() || '0'}</div>
            <div className="text-gray-400 text-sm">Puntos de Arena</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AchievementsTab = ({ character }) => {
  const achievements = character?.achievements || [];

  return (
    <div className="space-y-6">
      {/* Achievement Summary */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-4">Resumen de Logros</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-gray-700/50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-yellow-400">{character?.achievementPoints?.toLocaleString() || '0'}</div>
            <div className="text-gray-400">Puntos Totales</div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-400">{achievements.filter(a => a.completed).length}</div>
            <div className="text-gray-400">Completados</div>
          </div>
          <div className="bg-gray-700/50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">{achievements.filter(a => !a.completed).length}</div>
            <div className="text-gray-400">En Progreso</div>
          </div>
        </div>
      </div>

      {/* Recent Achievements */}
      <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
        <h3 className="text-xl font-bold text-white mb-4">Logros</h3>
        {achievements.length > 0 ? (
          <div className="space-y-4">
            {achievements.map((achievement) => (
              <div key={achievement.id} className={`bg-gray-700/50 rounded-lg p-4 flex items-center space-x-4 ${
                achievement.completed ? 'border-l-4 border-green-500' : 'border-l-4 border-yellow-500'
              }`}>
                <div className="w-12 h-12 bg-gray-600 rounded-lg flex items-center justify-center">
                  {achievement.icon ? (
                    <img 
                      src={`https://wow.zamimg.com/images/wow/icons/medium/${achievement.icon}.jpg`}
                      alt={achievement.name}
                      className="w-8 h-8"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextElementSibling.style.display = 'block';
                      }}
                    />
                  ) : null}
                  <span className="text-xs text-gray-400">{achievement.name?.substring(0, 2)}</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-white font-bold">{achievement.name || 'Logro sin nombre'}</h4>
                  <p className="text-gray-400 text-sm">{achievement.description || 'Sin descripción'}</p>
                  {achievement.progress && !achievement.completed && (
                    <p className="text-yellow-400 text-sm mt-1">Progreso: {achievement.progress}</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-yellow-400 font-bold">{achievement.points || 0} pts</div>
                  {achievement.completedDate && (
                    <div className="text-gray-400 text-xs">{new Date(achievement.completedDate).toLocaleDateString()}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 text-lg mb-2">No hay logros disponibles</div>
            <div className="text-gray-500 text-sm">Los logros aparecerán aquí cuando estén disponibles</div>
          </div>
        )}
      </div>
    </div>
  );
};

// Servicio actualizado para la API de armory
export const armoryService = {
  async getCharacterArmory(characterName, realm) {
    try {
      const response = await api.get(API_ENDPOINTS.ARMORY.CHARACTER(characterName, realm));
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch character armory');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching character armory:', error);
      throw error;
    }
  },

  async getCharacterEquipment(characterName, realm) {
    try {
      const response = await api.get(API_ENDPOINTS.ARMORY.EQUIPMENT(characterName, realm));
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch character equipment');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching character equipment:', error);
      throw error;
    }
  },

  async getCharacterStats(characterName, realm) {
    try {
      const response = await api.get(API_ENDPOINTS.ARMORY.STATS(characterName, realm));
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch character stats');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching character stats:', error);
      throw error;
    }
  },

  async getCharacterAchievements(characterName, realm) {
    try {
      const response = await api.get(API_ENDPOINTS.ARMORY.ACHIEVEMENTS(characterName, realm));
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch character achievements');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching character achievements:', error);
      throw error;
    }
  },

  async getCharacterPvP(characterName, realm) {
    try {
      const response = await api.get(API_ENDPOINTS.ARMORY.PVP(characterName, realm));
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch character PvP data');
      }
      
      return response.data;
    } catch (error) {
      console.error('Error fetching character PvP:', error);
      throw error;
    }
  }
};

export default ArmoryPage;