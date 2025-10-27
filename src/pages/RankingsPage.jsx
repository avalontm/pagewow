// src/pages/RankingsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { playerServices, guildServices } from '../services/gameServices';
import serverService from '../services/serverService';

const RankingsPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('players');
  const [loading, setLoading] = useState(false);
  const [players, setPlayers] = useState([]);
  const [guilds, setGuilds] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 50
  });
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    sortBy: 'level',
    order: 'desc'
  });

  // Cargar datos al montar el componente y cuando cambie el tab
  useEffect(() => {
    loadRankingData();
  }, [activeTab, pagination.currentPage, filters]);

  const loadRankingData = async () => {
    setLoading(true);
    setError(null);

    try {
      if (activeTab === 'players') {
        await loadPlayerRanking();
      } else {
        await loadGuildRanking();
      }
    } catch (err) {
      console.error('Error loading ranking data:', err);
      setError('Error al cargar los datos del ranking. Por favor intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const loadPlayerRanking = async () => {
    try {
      const params = {
        page: pagination.currentPage,
        limit: pagination.itemsPerPage,
        sortBy: filters.sortBy,
        order: filters.order
      };

      const response = await playerServices.getRanking(params);
      
      setPlayers(response.players || response.characters || response.data || []);
      
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          totalPages: response.pagination.totalPages,
          totalItems: response.pagination.totalItems,
          currentPage: response.pagination.currentPage
        }));
      }
    } catch (error) {
      console.error('Error loading player ranking:', error);
      try {
        const fallbackData = await serverService.getTopPlayers(50);
        const fallbackPlayers = fallbackData.data || fallbackData.players || fallbackData || [];
        setPlayers(fallbackPlayers);
      } catch (fallbackError) {
        throw new Error('No se pudieron cargar los datos de jugadores');
      }
    }
  };

  const loadGuildRanking = async () => {
    try {
      const params = {
        page: pagination.currentPage,
        limit: pagination.itemsPerPage,
        sortBy: filters.sortBy,
        order: filters.order
      };

      const response = await guildServices.getRanking(params);
      
      setGuilds(response.guilds || response.data || []);
      
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          totalPages: response.pagination.totalPages,
          totalItems: response.pagination.totalItems,
          currentPage: response.pagination.currentPage
        }));
      }
    } catch (error) {
      console.error('Error loading guild ranking:', error);
      try {
        const fallbackData = await serverService.getTopGuilds(50);
        setGuilds(fallbackData.guilds || fallbackData || []);
      } catch (fallbackError) {
        throw new Error('No se pudieron cargar los datos de guilds');
      }
    }
  };

  // Función para navegar al armory del personaje
  const handlePlayerClick = (playerName, realm = 'default-realm') => {
    if (playerName) {
      navigate(`/armory/${encodeURIComponent(realm)}/${encodeURIComponent(playerName)}`);
    }
  };

  // Función para navegar al detalle del guild
  const handleGuildClick = (guildName, realm = 'default-realm') => {
    if (guildName) {
      navigate(`/guild/${encodeURIComponent(realm)}/${encodeURIComponent(guildName)}`);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, currentPage: newPage }));
  };

  const handleSortChange = (sortBy) => {
    setFilters(prev => ({
      sortBy,
      order: prev.sortBy === sortBy && prev.order === 'desc' ? 'asc' : 'desc'
    }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const getClassColor = (className) => {
    const classColors = {
      'Death Knight': 'text-red-400',
      'Shaman': 'text-blue-400',
      'Mage': 'text-cyan-400',
      'Demon Hunter': 'text-purple-400',
      'Hunter': 'text-green-400',
      'Warrior': 'text-yellow-400',
      'Paladin': 'text-pink-400',
      'Priest': 'text-white',
      'Warlock': 'text-purple-300',
      'Rogue': 'text-yellow-300',
      'Druid': 'text-orange-400'
    };
    return classColors[className] || 'text-gray-400';
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-gray-300';
    if (rank === 3) return 'text-orange-400';
    return 'text-gray-400';
  };

  // Función para obtener nombre de raza por ID
  const getRaceName = (raceId) => {
    const races = {
      1: 'Human',
      2: 'Orc',
      3: 'Dwarf',
      4: 'Night Elf',
      5: 'Undead',
      6: 'Tauren',
      7: 'Gnome',
      8: 'Troll',
      10: 'Blood Elf',
      11: 'Draenei'
    };
    return races[raceId] || 'Unknown';
  };

  // Función para obtener nombre de clase por ID
  const getClassName = (classId) => {
    const classes = {
      1: 'Warrior',
      2: 'Paladin',
      3: 'Hunter',
      4: 'Rogue',
      5: 'Priest',
      6: 'Death Knight',
      7: 'Shaman',
      8: 'Mage',
      9: 'Warlock',
      11: 'Druid'
    };
    return classes[classId] || 'Unknown';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando rankings..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Rankings del Servidor
          </h1>
          <p className="text-gray-300">
            Los mejores jugadores y guilds de nuestro servidor
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="wow-card mb-6 p-4 border-l-4 border-red-500 bg-red-900/20">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-red-400">{error}</p>
                <button
                  onClick={loadRankingData}
                  className="mt-2 text-sm text-red-300 underline hover:text-red-200"
                >
                  Intentar de nuevo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="wow-card p-1">
            <div className="flex space-x-1">
              <button
                onClick={() => handleTabChange('players')}
                className={`px-6 py-2 rounded-md transition-colors ${
                  activeTab === 'players'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Jugadores
              </button>
              <button
                onClick={() => handleTabChange('guilds')}
                className={`px-6 py-2 rounded-md transition-colors ${
                  activeTab === 'guilds'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Guilds
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'players' ? (
          <>
            {/* Top 3 Podio - Solo mostrar en primera página */}
            {pagination.currentPage === 1 && players.length >= 3 && (
              <div className="mb-16">
                <h2 className="text-3xl font-bold text-white text-center mb-20 flex items-center justify-center gap-3">
                  <span className="text-yellow-400">★</span>
                  Top 3 Leyendas
                  <span className="text-yellow-400">★</span>
                </h2>
                
                <div className="flex items-end justify-center gap-4 w-full">
                  {/* 2do Lugar - 25% */}
                  <div className="flex flex-col items-center w-1/4">
                    <div className="relative group cursor-pointer w-full" onClick={() => {
                      const player = players[1];
                      const playerName = player?.name || player?.character_name || player?.Name;
                      handlePlayerClick(playerName, player?.realm);
                    }}>
                      {/* Marco plateado */}
                      <div className="relative p-1 bg-gradient-to-br from-gray-300 via-gray-100 to-gray-400 rounded-xl shadow-2xl transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-gray-400/50">
                        <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 border-2 border-gray-300">
                          {/* Medalla */}
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-br from-gray-300 to-gray-500 rounded-full p-3 border-4 border-gray-200 shadow-xl z-10">
                            <span className="text-3xl font-bold text-gray-800">2</span>
                          </div>
                          
                          <div className="mt-4 text-center">
                            <div className="text-2xl font-bold text-white mb-2 group-hover:text-gray-300 transition-colors truncate">
                              {players[1]?.name || players[1]?.character_name || players[1]?.Name}
                            </div>
                            <div className={`text-lg font-semibold mb-3 ${getClassColor(players[1]?.class_name || getClassName(players[1]?.class))}`}>
                              {players[1]?.class_name || getClassName(players[1]?.class)}
                            </div>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-400">Nivel:</span>
                                <span className="text-white font-bold">{players[1]?.level || players[1]?.Level}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-400">Score:</span>
                                <span className="text-green-400 font-bold">
                                  {(players[1]?.score || players[1]?.pvp_score || players[1]?.experience || 0).toLocaleString()}
                                </span>
                              </div>
                              {(players[1]?.guild || players[1]?.guild_name) && (
                                <div className="flex justify-between items-center">
                                  <span className="text-gray-400">Guild:</span>
                                  <span className="text-blue-400 text-xs truncate ml-2">{players[1]?.guild || players[1]?.guild_name}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* Efecto brillo */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gray-300/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"></div>
                    </div>
                  </div>

                  {/* 1er Lugar - 50% MÁS ANCHO */}
                  <div className="flex flex-col items-center w-1/2 mt-8">
                    <div className="relative group cursor-pointer w-full" onClick={() => {
                      const player = players[0];
                      const playerName = player?.name || player?.character_name || player?.Name;
                      handlePlayerClick(playerName, player?.realm);
                    }}>
                      {/* Marco dorado con brillo */}
                      <div className="relative p-1 bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-600 rounded-xl shadow-2xl transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-yellow-500/50 animate-pulse">
                        <div className="bg-gradient-to-br from-yellow-900 to-yellow-950 rounded-lg p-8 border-2 border-yellow-400">
                          {/* Corona */}
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-20">
                            <div className="text-6xl animate-bounce">👑</div>
                          </div>
                          
                          {/* Medalla */}
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-full p-4 border-4 border-yellow-200 shadow-xl mt-12 z-10">
                            <span className="text-4xl font-bold text-yellow-900">1</span>
                          </div>
                          
                          <div className="mt-16 text-center">
                            <div className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-500 mb-3 group-hover:from-yellow-100 group-hover:to-yellow-400 transition-all">
                              {players[0]?.name || players[0]?.character_name || players[0]?.Name}
                            </div>
                            <div className={`text-2xl font-bold mb-4 ${getClassColor(players[0]?.class_name || getClassName(players[0]?.class))}`}>
                              {players[0]?.class_name || getClassName(players[0]?.class)}
                            </div>
                            <div className="space-y-3">
                              <div className="flex justify-between items-center text-lg">
                                <span className="text-yellow-300">Nivel:</span>
                                <span className="text-white font-bold text-2xl">{players[0]?.level || players[0]?.Level}</span>
                              </div>
                              <div className="flex justify-between items-center text-lg">
                                <span className="text-yellow-300">Score:</span>
                                <span className="text-green-400 font-bold text-2xl">
                                  {(players[0]?.score || players[0]?.pvp_score || players[0]?.experience || 0).toLocaleString()}
                                </span>
                              </div>
                              {(players[0]?.guild || players[0]?.guild_name) && (
                                <div className="flex justify-between items-center text-base">
                                  <span className="text-yellow-300">Guild:</span>
                                  <span className="text-blue-400 font-semibold">{players[0]?.guild || players[0]?.guild_name}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* Efecto brillo dorado */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"></div>
                    </div>
                  </div>

                  {/* 3er Lugar - 25% */}
                  <div className="flex flex-col items-center w-1/4">
                    <div className="relative group cursor-pointer w-full" onClick={() => {
                      const player = players[2];
                      const playerName = player?.name || player?.character_name || player?.Name;
                      handlePlayerClick(playerName, player?.realm);
                    }}>
                      {/* Marco bronce */}
                      <div className="relative p-1 bg-gradient-to-br from-orange-400 via-orange-600 to-orange-700 rounded-xl shadow-2xl transform transition-all duration-300 group-hover:scale-105 group-hover:shadow-orange-500/50">
                        <div className="bg-gradient-to-br from-orange-900 to-orange-950 rounded-lg p-5 border-2 border-orange-500">
                          {/* Medalla */}
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-gradient-to-br from-orange-400 to-orange-700 rounded-full p-3 border-4 border-orange-300 shadow-xl z-10">
                            <span className="text-3xl font-bold text-orange-900">3</span>
                          </div>
                          
                          <div className="mt-4 text-center">
                            <div className="text-2xl font-bold text-white mb-2 group-hover:text-orange-200 transition-colors truncate">
                              {players[2]?.name || players[2]?.character_name || players[2]?.Name}
                            </div>
                            <div className={`text-lg font-semibold mb-3 ${getClassColor(players[2]?.class_name || getClassName(players[2]?.class))}`}>
                              {players[2]?.class_name || getClassName(players[2]?.class)}
                            </div>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-400">Nivel:</span>
                                <span className="text-white font-bold">{players[2]?.level || players[2]?.Level}</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-400">Score:</span>
                                <span className="text-green-400 font-bold">
                                  {(players[2]?.score || players[2]?.pvp_score || players[2]?.experience || 0).toLocaleString()}
                                </span>
                              </div>
                              {(players[2]?.guild || players[2]?.guild_name) && (
                                <div className="flex justify-between items-center">
                                  <span className="text-gray-400">Guild:</span>
                                  <span className="text-blue-400 text-xs truncate ml-2">{players[2]?.guild || players[2]?.guild_name}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      {/* Efecto brillo */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-xl"></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tabla normal para el resto */}
            <div className="wow-card overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">
                  {pagination.currentPage === 1 && players.length >= 3 ? 'Resto del Ranking' : 'Top Jugadores'}
                </h2>
                <div className="flex items-center space-x-4">
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="bg-gray-800 text-white px-3 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="level">Nivel</option>
                    <option value="pvp_score">PvP Score</option>
                    <option value="experience">Experiencia</option>
                  </select>
                  <span className="text-gray-400 text-sm">
                    {pagination.totalItems ? `${pagination.totalItems} jugadores` : ''}
                  </span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-800/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Rank
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Jugador
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                          onClick={() => handleSortChange('level')}>
                        Nivel {filters.sortBy === 'level' && (filters.order === 'desc' ? '↓' : '↑')}
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Raza
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Clase
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                        Guild
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                          onClick={() => handleSortChange('pvp_score')}>
                        Score {filters.sortBy === 'pvp_score' && (filters.order === 'desc' ? '↓' : '↑')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {players.length > 0 ? players.map((player, index) => {
                      const rank = (pagination.currentPage - 1) * pagination.itemsPerPage + index + 1;
                      
                      // Skip top 3 en primera página si están en el podio
                      if (pagination.currentPage === 1 && rank <= 3) {
                        return null;
                      }
                      
                      const playerName = player.name || player.character_name || player.Name;
                      const playerRealm = player.realm || 'default-realm';
                      const raceName = player.race_name || getRaceName(player.race);
                      const className = player.class_name || getClassName(player.class) || player.character_class || player.Class;
                      
                      return (
                        <tr key={player.id || playerName || index} className="hover:bg-gray-800/30 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`text-lg font-bold ${getRankColor(rank)}`}>
                              #{rank}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div 
                              className="text-white font-medium cursor-pointer hover:text-blue-400 transition-colors flex items-center group"
                              onClick={() => handlePlayerClick(playerName, playerRealm)}
                              title="Ver Armory del personaje"
                            >
                              {playerName}
                              <svg 
                                className="w-4 h-4 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-gray-300">{player.level || player.Level}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-gray-300">{raceName}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`font-medium ${getClassColor(className)}`}>
                              {className}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div 
                              className={`${player.guild || player.guild_name || player.GuildName ? 'text-blue-400 cursor-pointer hover:text-blue-300' : 'text-gray-400'}`}
                              onClick={() => {
                                const guildName = player.guild || player.guild_name || player.GuildName;
                                if (guildName) {
                                  handleGuildClick(guildName, playerRealm);
                                }
                              }}
                            >
                              {player.guild || player.guild_name || player.GuildName || '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-green-400 font-medium">
                              {(player.score || player.pvp_score || player.experience || player.Experience || 0).toLocaleString()}
                            </div>
                          </td>
                        </tr>
                      );
                    }) : (
                      <tr>
                        <td colSpan="7" className="px-6 py-8 text-center text-gray-400">
                          No hay jugadores disponibles
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <div className="wow-card overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Top Guilds</h2>
              <div className="flex items-center space-x-4">
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="bg-gray-800 text-white px-3 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                >
                  <option value="level">Nivel</option>
                  <option value="members">Miembros</option>
                  <option value="score">Score</option>
                </select>
                <span className="text-gray-400 text-sm">
                  {pagination.totalItems ? `${pagination.totalItems} guilds` : ''}
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Guild
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                        onClick={() => handleSortChange('members')}>
                      Miembros {filters.sortBy === 'members' && (filters.order === 'desc' ? '↓' : '↑')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Líder
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                        onClick={() => handleSortChange('level')}>
                      Nivel {filters.sortBy === 'level' && (filters.order === 'desc' ? '↓' : '↑')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
                        onClick={() => handleSortChange('score')}>
                      Score {filters.sortBy === 'score' && (filters.order === 'desc' ? '↓' : '↑')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {guilds.length > 0 ? guilds.map((guild, index) => {
                    const rank = (pagination.currentPage - 1) * pagination.itemsPerPage + index + 1;
                    const guildName = guild.name || guild.guild_name;
                    const leaderName = guild.leader || guild.leader_name;
                    
                    return (
                      <tr key={guild.id || guildName || index} className="hover:bg-gray-800/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-lg font-bold ${getRankColor(rank)}`}>
                            #{rank}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div 
                            className="text-white font-medium text-lg cursor-pointer hover:text-blue-400 transition-colors"
                            onClick={() => handleGuildClick(guildName, guild.realm)}
                          >
                            {guildName}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-gray-300">{guild.members || guild.member_count || 0}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div 
                            className={`${leaderName ? 'text-blue-400 cursor-pointer hover:text-blue-300' : 'text-gray-400'}`}
                            onClick={() => {
                              if (leaderName) {
                                handlePlayerClick(leaderName, guild.realm);
                              }
                            }}
                          >
                            {leaderName || '-'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-gray-300">{guild.level || guild.guild_level || '-'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-green-400 font-medium">
                            {(guild.score || guild.guild_score || 0).toLocaleString()}
                          </div>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-gray-400">
                        No hay guilds disponibles
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-8 flex justify-center">
            <div className="wow-card px-6 py-3">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1}
                  className="px-3 py-1 rounded bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600"
                >
                  Anterior
                </button>
                
                <span className="text-gray-300">
                  Página {pagination.currentPage} de {pagination.totalPages}
                </span>
                
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="px-3 py-1 rounded bg-gray-700 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600"
                  >
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RankingsPage;