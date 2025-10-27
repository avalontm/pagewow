// src/pages/ProfilePage.jsx - Para ver detalles de un personaje específico
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { useToast } from '../hooks/useToast';
import { formatters } from '../utils/formatters';
import { getClassColor } from '../utils/classColors';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { LoadingButton } from '../components/common/LoadingButton';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { characterService } from '../services/characterService';

const ProfilePage = () => {
  const { id: characterId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showError } = useToast();
  const { loading, execute } = useApi();
  
  const [character, setCharacter] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Cargar datos del personaje
  useEffect(() => {
    if (characterId) {
      loadCharacterDetails();
    }
  }, [characterId]);

  const loadCharacterDetails = async () => {
    await execute(
      () => characterService.getCharacterDetails(characterId),
      {
        onSuccess: (response) => {
          if (response.success) {
            const characterData = characterService.formatCharacterData(response.data);
            setCharacter(characterData);
            
            // Verificar si el usuario actual es el dueño del personaje
            setIsOwner(user && user.id === response.data.account_id);
          } else {
            showError('Personaje no encontrado');
            navigate('/account');
          }
        },
        onError: (error) => {
          showError(`Error al cargar personaje: ${error.message}`);
          navigate('/account');
        }
      }
    );
  };

  // Loading state
  if (loading && !character) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando perfil del personaje..." />
      </div>
    );
  }

  // Error state
  if (!character) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="wow-card p-8 max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">
              Personaje no encontrado
            </h2>
            <p className="text-gray-400 mb-6">
              El personaje que buscas no existe o no tienes permisos para verlo.
            </p>
            <LoadingButton
              onClick={() => navigate('/account')}
              className="wow-btn-primary"
            >
              ← Volver a mi cuenta
            </LoadingButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header del personaje */}
          <div className="wow-card p-8 mb-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-gray-600 to-gray-800 rounded-xl flex items-center justify-center border-3 border-gray-600">
                    <span className="text-4xl font-bold text-white">
                      {character.name?.charAt(0) || '?'}
                    </span>
                  </div>
                  {character.online && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full border-3 border-gray-800 animate-pulse flex items-center justify-center">
                      <span className="text-xs">🟢</span>
                    </div>
                  )}
                </div>
                
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2">{character.name}</h1>
                  <div className="flex items-center gap-4 text-lg mb-3">
                    <span className={`font-bold ${getClassColor(character.class_name)}`}>
                      {character.class_name}
                    </span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{character.race_name}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-300">{character.gender_name}</span>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <span className="text-yellow-400 font-bold text-2xl">
                        {character.level}
                      </span>
                      <span className="text-gray-400">Nivel</span>
                    </div>
                    
                    {character.online && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-900/50 text-green-400 border border-green-500/30">
                        🟢 En línea
                      </span>
                    )}
                    
                    {isOwner && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-900/50 text-blue-400 border border-blue-500/30">
                        👑 Tu personaje
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <button
                  onClick={() => navigate(isOwner ? '/account' : '/rankings')}
                  className="wow-btn-secondary mb-2"
                >
                  ← {isOwner ? 'Mi Cuenta' : 'Rankings'}
                </button>
                {character.guild_name && (
                  <div className="text-sm text-gray-400">
                    Guild: <span className="text-purple-400">{character.guild_name}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Estadísticas principales */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mt-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-400 mb-1">
                  {character.level || 1}
                </div>
                <div className="text-gray-400 text-sm">Nivel</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-400 mb-1">
                  {character.played_time_formatted || '0m'}
                </div>
                <div className="text-gray-400 text-sm">Tiempo Jugado</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-400 mb-1">
                  {character.money_formatted || '0c'}
                </div>
                <div className="text-gray-400 text-sm">Oro</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-400 mb-1">
                  {character.zone_name || 'Desconocida'}
                </div>
                <div className="text-gray-400 text-sm">Ubicación</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-400 mb-1">
                  {character.honor_points || 0}
                </div>
                <div className="text-gray-400 text-sm">Honor</div>
              </div>
            </div>
          </div>

          {/* Navegación por pestañas */}
          <div className="wow-card p-0 mb-8">
            <div className="flex border-b border-gray-700">
              {[
                { id: 'overview', label: '📊 General', icon: '📊' },
                { id: 'equipment', label: '⚔️ Equipo', icon: '⚔️' },
                { id: 'talents', label: '🌟 Talentos', icon: '🌟' },
                { id: 'achievements', label: '🏆 Logros', icon: '🏆' },
                { id: 'stats', label: '📈 Estadísticas', icon: '📈' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-4 font-medium text-sm transition-colors border-b-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-400 bg-gray-800/50'
                      : 'border-transparent text-gray-400 hover:text-white hover:bg-gray-800/30'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Contenido de las pestañas */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Contenido principal */}
            <div className="xl:col-span-2">
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  {/* Información general */}
                  <div className="wow-card p-6">
                    <h2 className="text-xl font-bold text-white mb-6">📋 Información General</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2">
                            Nombre completo
                          </label>
                          <div className="text-white text-lg font-medium">{character.name}</div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2">
                            Raza y género
                          </label>
                          <div className="text-white">
                            {character.race_name} {character.gender_name}
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2">
                            Clase
                          </label>
                          <div className={`font-medium ${getClassColor(character.class_name)}`}>
                            {character.class_name}
                          </div>
                          <div className="text-sm text-gray-500 mt-1">
                            {characterService.getRoleDescription(character.class_name)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2">
                            Nivel actual
                          </label>
                          <div className="text-yellow-400 text-2xl font-bold">
                            {character.level || 1}
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2">
                            Experiencia
                          </label>
                          <div className="text-blue-400">
                            {formatters.number(character.xp || 0)} XP
                          </div>
                          {character.level < 80 && (
                            <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ width: `${((character.xp || 0) / (character.next_level_xp || 1)) * 100}%` }}
                              ></div>
                            </div>
                          )}
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-400 mb-2">
                            Estado
                          </label>
                          <div className={character.online ? "text-green-400" : "text-gray-400"}>
                            {character.online ? "🟢 En línea" : "⚪ Desconectado"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Ubicación y Guild */}
                  <div className="wow-card p-6">
                    <h2 className="text-xl font-bold text-white mb-6">🌍 Ubicación y Organización</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Ubicación actual
                        </label>
                        <div className="text-blue-400 text-lg">
                          📍 {character.zone_name || 'Ubicación desconocida'}
                        </div>
                        {character.map_name && character.map_name !== character.zone_name && (
                          <div className="text-gray-400 text-sm mt-1">
                            Mapa: {character.map_name}
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">
                          Guild
                        </label>
                        {character.guild_name ? (
                          <div className="text-purple-400 text-lg">
                            🏰 {character.guild_name}
                          </div>
                        ) : (
                          <div className="text-gray-400">
                            Sin guild
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Progreso reciente */}
                  <div className="wow-card p-6">
                    <h2 className="text-xl font-bold text-white mb-6">⚡ Actividad Reciente</h2>
                    
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-lg">
                        <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                          📈
                        </div>
                        <div>
                          <div className="text-white font-medium">
                            Nivel {character.level} alcanzado
                          </div>
                          <div className="text-gray-400 text-sm">
                            Última conexión: {formatters.dateTime(character.logout_time || new Date())}
                          </div>
                        </div>
                      </div>
                      
                      {character.played_time > 0 && (
                        <div className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-lg">
                          <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                            ⏱️
                          </div>
                          <div>
                            <div className="text-white font-medium">
                              Tiempo total jugado
                            </div>
                            <div className="text-green-400 text-sm">
                              {character.played_time_formatted}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'equipment' && (
                <div className="wow-card p-6">
                  <h2 className="text-xl font-bold text-white mb-6">⚔️ Equipo</h2>
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🎒</div>
                    <div className="text-gray-400 text-lg">
                      Información de equipo no disponible
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      Esta funcionalidad estará disponible próximamente
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'talents' && (
                <div className="wow-card p-6">
                  <h2 className="text-xl font-bold text-white mb-6">🌟 Talentos</h2>
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🌳</div>
                    <div className="text-gray-400 text-lg">
                      Árbol de talentos no disponible
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      Esta funcionalidad estará disponible próximamente
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'achievements' && (
                <div className="wow-card p-6">
                  <h2 className="text-xl font-bold text-white mb-6">🏆 Logros</h2>
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🏅</div>
                    <div className="text-gray-400 text-lg">
                      Sistema de logros no disponible
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      Esta funcionalidad estará disponible próximamente
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="wow-card p-6">
                  <h2 className="text-xl font-bold text-white mb-6">📈 Estadísticas Detalladas</h2>
                  
                  <div className="space-y-6">
                    {/* Estadísticas básicas */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">⚔️ Combate</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="bg-gray-800/30 p-4 rounded-lg text-center">
                          <div className="text-red-400 font-bold text-xl">
                            {character.health || 100}
                          </div>
                          <div className="text-gray-400 text-sm">Vida</div>
                        </div>
                        <div className="bg-gray-800/30 p-4 rounded-lg text-center">
                          <div className="text-blue-400 font-bold text-xl">
                            {character.power || 100}
                          </div>
                          <div className="text-gray-400 text-sm">Maná/Energía</div>
                        </div>
                        <div className="bg-gray-800/30 p-4 rounded-lg text-center">
                          <div className="text-yellow-400 font-bold text-xl">
                            {character.strength || 10}
                          </div>
                          <div className="text-gray-400 text-sm">Fuerza</div>
                        </div>
                      </div>
                    </div>

                    {/* Estadísticas PvP */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">⚔️ JvJ (PvP)</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-gray-800/30 p-4 rounded-lg text-center">
                          <div className="text-red-400 font-bold text-xl">
                            {character.honor_points || 0}
                          </div>
                          <div className="text-gray-400 text-sm">Honor</div>
                        </div>
                        <div className="bg-gray-800/30 p-4 rounded-lg text-center">
                          <div className="text-purple-400 font-bold text-xl">
                            {character.arena_points || 0}
                          </div>
                          <div className="text-gray-400 text-sm">Arena</div>
                        </div>
                        <div className="bg-gray-800/30 p-4 rounded-lg text-center">
                          <div className="text-green-400 font-bold text-xl">
                            {character.total_kills || 0}
                          </div>
                          <div className="text-gray-400 text-sm">Kills</div>
                        </div>
                        <div className="bg-gray-800/30 p-4 rounded-lg text-center">
                          <div className="text-orange-400 font-bold text-xl">
                            {character.honor_rank || 0}
                          </div>
                          <div className="text-gray-400 text-sm">Rango</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Panel lateral */}
            <div className="space-y-6">
              {/* Resumen del personaje */}
              <div className="wow-card p-6">
                <h2 className="text-lg font-bold text-white mb-4">📝 Resumen</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Creado:</span>
                    <span className="text-gray-300">
                      {formatters.date(character.createdate || new Date())}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Facción:</span>
                    <span className={character.race_name?.includes('Orco') || character.race_name?.includes('Troll') || character.race_name?.includes('Tauren') || character.race_name?.includes('No-muerto') ? 'text-red-400' : 'text-blue-400'}>
                      {character.race_name?.includes('Orco') || character.race_name?.includes('Troll') || character.race_name?.includes('Tauren') || character.race_name?.includes('No-muerto') ? '🔴 Horda' : '🔵 Alianza'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Rol:</span>
                    <span className="text-gray-300">
                      {characterService.getRoleDescription(character.class_name).split(':')[0]}
                    </span>
                  </div>
                </div>
              </div>

              {/* Acciones */}
              {isOwner && (
                <div className="wow-card p-6">
                  <h2 className="text-lg font-bold text-white mb-4">⚡ Acciones</h2>
                  <div className="space-y-3">
                    <button
                      onClick={() => navigate('/account')}
                      className="w-full wow-btn-primary text-sm py-2"
                    >
                      👤 Mi Cuenta
                    </button>
                    <button
                      onClick={() => navigate('/create-character')}
                      className="w-full wow-btn-secondary text-sm py-2"
                    >
                      ✨ Crear Otro Personaje
                    </button>
                  </div>
                </div>
              )}

              {/* Comparar con otros jugadores */}
              <div className="wow-card p-6">
                <h2 className="text-lg font-bold text-white mb-4">📊 Comparar</h2>
                <div className="space-y-3">
                  <button
                    onClick={() => navigate('/rankings')}
                    className="w-full wow-btn-secondary text-sm py-2"
                  >
                    🏆 Ver Rankings
                  </button>
                  <button
                    onClick={() => navigate('/guilds')}
                    className="w-full wow-btn-secondary text-sm py-2"
                  >
                    🏰 Explorar Guilds
                  </button>
                </div>
              </div>

              {/* Información del servidor */}
              <div className="wow-card p-4">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-green-400 font-medium text-sm">Servidor Online</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    {character.online ? 'Este personaje está conectado' : 'Personaje desconectado'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default ProfilePage;