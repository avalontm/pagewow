// src/pages/GuildsPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { apiRequest } from '../config/api';

const GuildsPage = () => {
  const [guilds, setGuilds] = useState([]);
  const [filteredGuilds, setFilteredGuilds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

  // Cargar guilds desde la API
  const loadGuilds = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Cargando guilds desde /guilds/top...');
      
      const response = await apiRequest.get('/guilds/top', {
        params: { 
          limit: 100 // Obtener hasta 100 guilds
        }
      });

      console.log('Respuesta de guilds:', response.data);

      if (response.data && response.data.success && response.data.data) {
        const guildsData = response.data.data;
        setGuilds(guildsData);
        setFilteredGuilds(guildsData);
      } else {
        console.warn('Respuesta inesperada:', response.data);
        setError('No se pudieron cargar las guilds');
        setGuilds([]);
        setFilteredGuilds([]);
      }
    } catch (err) {
      console.error('Error cargando guilds:', err);
      setError(err.response?.data?.message || 'Error de conexión al cargar las guilds');
      setGuilds([]);
      setFilteredGuilds([]);
    } finally {
      setLoading(false);
    }
  };

  // Función para filtrar guilds localmente
  const filterGuilds = (searchQuery) => {
    if (!searchQuery || searchQuery.trim() === '') {
      setFilteredGuilds(guilds);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const filtered = guilds.filter(guild => {
      const name = guild.name ? guild.name.toLowerCase() : '';
      const leader = guild.leader ? guild.leader.toLowerCase() : '';
      
      return name.includes(query) || leader.includes(query);
    });

    setFilteredGuilds(filtered);
  };

  // Cargar guilds al montar el componente
  useEffect(() => {
    loadGuilds();
  }, []);

  // Filtrar guilds cuando cambie el término de búsqueda
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      filterGuilds(searchTerm);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, guilds]);

  // Función para obtener el color de la facción
  const getFactionColor = (faction) => {
    if (!faction) return 'bg-gray-500/20 text-gray-400';
    
    const lowerFaction = faction.toString().toLowerCase();
    if (lowerFaction.includes('alliance') || lowerFaction.includes('alianza')) {
      return 'bg-blue-500/20 text-blue-400';
    } else if (lowerFaction.includes('horde')) {
      return 'bg-red-500/20 text-red-400';
    }
    return 'bg-gray-500/20 text-gray-400';
  };

  // Función para formatear fecha
  const formatDate = (dateString) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return null;
    }
  };

  // Renderizado del loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando guilds..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Top Guilds
          </h1>
          <p className="text-gray-300 text-lg">
            Las guilds más destacadas del servidor
          </p>
          <div className="mt-4 flex justify-center space-x-4 text-sm text-gray-400">
            <span>Total: {guilds.length} guilds</span>
            {searchTerm && (
              <span>Mostrando: {filteredGuilds.length} resultados</span>
            )}
          </div>
        </div>

        {/* Barra de búsqueda */}
        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar guild o líder..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 pl-10 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <svg className="h-4 w-4 text-gray-400 hover:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Mensaje de error */}
        {error && (
          <div className="mb-8 p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
            <div className="flex justify-between items-center">
              <p className="text-red-400">{error}</p>
              <button 
                onClick={loadGuilds}
                className="text-blue-400 hover:text-blue-300 underline text-sm"
              >
                Reintentar
              </button>
            </div>
          </div>
        )}

        {/* Grid de guilds */}
        {filteredGuilds.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGuilds.map((guild, index) => (
              <div 
                key={guild.id || guild.name || index} 
                className="wow-card p-6 hover:scale-105 transition-all duration-300 hover:shadow-xl"
              >
                {/* Header de la guild */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white truncate" title={guild.name}>
                      {guild.name || 'Sin nombre'}
                    </h3>
                  </div>
                  {guild.faction && (
                    <span className={`ml-2 px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${getFactionColor(guild.faction)}`}>
                      {guild.faction}
                    </span>
                  )}
                </div>

                {/* Descripción (si existe) */}
                {guild.description && (
                  <p className="text-gray-300 text-sm mb-4 line-clamp-2" title={guild.description}>
                    {guild.description}
                  </p>
                )}

                {/* Estadísticas de la guild */}
                <div className="space-y-2 mb-4">
                  {/* Líder */}
                  {guild.leader && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Líder:</span>
                      <span className="text-blue-400 font-medium truncate ml-2" title={guild.leader}>
                        {guild.leader}
                      </span>
                    </div>
                  )}

                  {/* Miembros */}
                  {(guild.members !== undefined || guild.memberCount !== undefined) && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Miembros:</span>
                      <span className="text-white font-medium">
                        {guild.members || guild.memberCount || 0}
                      </span>
                    </div>
                  )}

                  {/* Nivel */}
                  {(guild.level !== undefined || guild.guild_level !== undefined) && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Nivel:</span>
                      <span className="text-green-400 font-medium">
                        {guild.level || guild.guild_level}
                      </span>
                    </div>
                  )}

                  {/* Fecha de creación */}
                  {(guild.createdAt || guild.created_at) && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Creada:</span>
                      <span className="text-yellow-400 text-xs">
                        {formatDate(guild.createdAt || guild.created_at)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Botón de ver detalles */}
                <Link
                  to={ROUTES.GUILD_DETAIL.replace(':id', guild.id || guild.name)}
                  className="wow-btn-primary w-full text-center py-2 text-sm font-medium"
                >
                  Ver Detalles
                </Link>
              </div>
            ))}
          </div>
        ) : (
          // Estado vacío
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              {searchTerm ? (
                <>
                  <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <h3 className="text-lg font-medium text-white mb-2">
                    Sin resultados
                  </h3>
                  <p className="text-gray-400 mb-4">
                    No se encontraron guilds que coincidan con <span className="text-blue-400">"{searchTerm}"</span>
                  </p>
                  <button
                    onClick={() => setSearchTerm('')}
                    className="text-blue-400 hover:text-blue-300 underline"
                  >
                    Ver todas las guilds
                  </button>
                </>
              ) : (
                <>
                  <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <h3 className="text-lg font-medium text-white mb-2">
                    No hay guilds disponibles
                  </h3>
                  <p className="text-gray-400 mb-4">
                    No se encontraron guilds en el servidor en este momento.
                  </p>
                  <button
                    onClick={loadGuilds}
                    className="wow-btn-primary px-4 py-2"
                  >
                    Recargar
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Footer con información adicional */}
        {filteredGuilds.length > 0 && !searchTerm && (
          <div className="mt-12 text-center text-gray-400 text-sm">
            <p>Mostrando las top {filteredGuilds.length} guilds del servidor</p>
            <p className="mt-1">Datos actualizados automáticamente</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default GuildsPage;