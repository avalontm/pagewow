// src/pages/GuildDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { apiRequest } from '../config/api';

const GuildDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [guild, setGuild] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Función para navegar al armory del personaje
  const handlePlayerClick = (playerName, realm = 'default-realm') => {
    if (playerName) {
      // Usar la misma estructura que RankingsPage para consistencia
      navigate(`/armory/${encodeURIComponent(realm)}/${encodeURIComponent(playerName)}`);
    }
  };

  // Cargar detalles de la guild
  const loadGuildDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Loading guild details for ID:', id);

      // Usar el endpoint correcto /api/guilds/:id
      const response = await apiRequest.get(`/guilds/${encodeURIComponent(id)}`);
      
      console.log('Guild API Response:', response.data);
      
      if (response.data.success && response.data.data) {
        const guildData = response.data.data;
        setGuild(guildData);
        
        // Los miembros están incluidos en guildData.members
        if (guildData.members && Array.isArray(guildData.members)) {
          setMembers(guildData.members);
          console.log('Members loaded:', guildData.members.length);
        } else {
          setMembers([]);
        }
      } else {
        setError('Guild no encontrada');
      }
    } catch (err) {
      console.error('Error loading guild details:', err);
      if (err.response?.status === 404) {
        setError('Guild no encontrada');
      } else {
        setError(err.response?.data?.message || 'Error al cargar los detalles de la guild');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadGuildDetails();
    }
  }, [id]);

  // Función para obtener color de clase
  const getClassColor = (className) => {
    if (!className) return 'text-gray-400';
    
    const classColors = {
      'Death Knight': 'text-red-400',
      'Warlock': 'text-purple-400',
      'Mage': 'text-cyan-400',
      'Warrior': 'text-yellow-400',
      'Paladin': 'text-pink-400',
      'Hunter': 'text-green-400',
      'Rogue': 'text-yellow-600',
      'Priest': 'text-white',
      'Shaman': 'text-blue-400',
      'Druid': 'text-orange-400',
    };
    return classColors[className] || 'text-gray-400';
  };

  // Función para obtener color de facción basada en raza
  const getFactionColor = (race) => {
    if (!race) return 'bg-gray-500/20 text-gray-400';
    
    // Razas Alliance: 1=Human, 3=Dwarf, 4=Night Elf, 7=Gnome, 11=Draenei
    const allianceRaces = [1, 3, 4, 7, 11];
    // Razas Horde: 2=Orc, 5=Undead, 6=Tauren, 8=Troll, 10=Blood Elf
    const hordeRaces = [2, 5, 6, 8, 10];
    
    if (allianceRaces.includes(race)) {
      return 'bg-blue-500/20 text-blue-400';
    } else if (hordeRaces.includes(race)) {
      return 'bg-red-500/20 text-red-400';
    }
    return 'bg-gray-500/20 text-gray-400';
  };

  // Función para obtener nombre de facción
  const getFactionName = (race) => {
    const allianceRaces = [1, 3, 4, 7, 11];
    return allianceRaces.includes(race) ? 'Alliance' : 'Horde';
  };

  // Función para formatear fecha desde timestamp
  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      // El timestamp parece ser en segundos, convertir a milisegundos
      const date = new Date(timestamp * 1000);
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'N/A';
    }
  };

  // Función para obtener nombre del rango
  const getRankName = (rankId) => {
    const ranks = {
      0: 'Guild Master',
      1: 'Officer',
      2: 'Veteran',
      3: 'Member',
      4: 'Initiate',
      5: 'Alt'
    };
    return ranks[rankId] || 'Member';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando guild..." />
      </div>
    );
  }

  if (error || !guild) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            {error || 'Guild no encontrada'}
          </h2>
          <div className="space-x-4">
            <button
              onClick={loadGuildDetails}
              className="wow-btn-primary px-4 py-2"
            >
              Intentar de nuevo
            </button>
            <Link to={ROUTES.GUILDS} className="wow-btn-secondary px-4 py-2">
              Volver a Guilds
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Determinar facción basada en el líder (primer miembro)
  const leaderMember = members.find(m => m.rank === 0) || members[0];
  const guildFaction = leaderMember ? getFactionName(leaderMember.race) : 'Unknown';

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="wow-card p-8 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start mb-6">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <h1 className="text-4xl font-bold text-white">{guild.name}</h1>
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${getFactionColor(leaderMember?.race)}`}>
                  {guildFaction}
                </span>
              </div>
              {guild.info && (
                <p className="text-gray-300 max-w-2xl">{guild.info}</p>
              )}
            </div>
            {/* Botón de solicitud (opcional) */}
            <button className="wow-btn-primary px-6 py-2 mt-4 md:mt-0">
              Solicitar Unirse
            </button>
          </div>

          {/* Estadísticas de la guild */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">
                {guild.avg_level || 'N/A'}
              </div>
              <div className="text-gray-400 text-sm">Nivel Promedio</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">
                {members.length || 0}
              </div>
              <div className="text-gray-400 text-sm">Miembros</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">
                {guild.leader_name || 'N/A'}
              </div>
              <div className="text-gray-400 text-sm">Líder</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">
                {guild.bank_money_formatted || '0c'}
              </div>
              <div className="text-gray-400 text-sm">Bank Money</div>
            </div>
          </div>

          {/* Información adicional */}
          <div className="mt-6 pt-6 border-t border-gray-700">
            {guild.motd && (
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-white mb-2">
                  Mensaje del Día
                </h3>
                <p className="text-gray-300 bg-gray-800/50 p-3 rounded">
                  {guild.motd}
                </p>
              </div>
            )}
            {guild.createdate && (
              <div className="text-sm text-gray-400">
                Fundada el: {formatDate(guild.createdate)}
              </div>
            )}
          </div>
        </div>

        {/* Members */}
        <div className="wow-card">
          <div className="px-6 py-4 border-b border-gray-700">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">
                Miembros ({members.length})
              </h2>
              <div className="text-sm text-gray-400">
                Online: {members.filter(m => m.online === 1).length}
              </div>
            </div>
          </div>
          
          {members.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Jugador
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Nivel
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Raza
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Clase
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Rango
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                      Nota
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {members
                    .sort((a, b) => a.rank - b.rank || b.level - a.level) // Ordenar por rango, luego por nivel
                    .map((member, index) => (
                    <tr key={member.guid || index} className="hover:bg-gray-800/30">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`w-3 h-3 rounded-full ${
                          member.online === 1 ? 'bg-green-400' : 'bg-gray-500'
                        }`} title={member.online === 1 ? 'Online' : 'Offline'}></div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div 
                          className="text-white font-medium cursor-pointer hover:text-blue-400 transition-colors flex items-center group"
                          onClick={() => handlePlayerClick(member.name, 'default-realm')}
                          title="Ver Armory del personaje"
                        >
                          {member.name}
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
                      <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                        {member.level}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-gray-300">
                        {member.race_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getClassColor(member.class_name)}>
                          {member.class_name}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded ${
                          member.rank === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                          member.rank === 1 ? 'bg-orange-500/20 text-orange-400' :
                          member.rank === 2 ? 'bg-purple-500/20 text-purple-400' :
                          member.rank === 3 ? 'bg-blue-500/20 text-blue-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {member.rank_name || getRankName(member.rank)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400 text-sm max-w-xs truncate" title={member.offnote}>
                        {member.offnote || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-gray-400">
                No hay información de miembros disponible
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GuildDetailPage;