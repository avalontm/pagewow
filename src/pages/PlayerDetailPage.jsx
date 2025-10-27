// src/pages/PlayerDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import LoadingSpinner from '../components/common/LoadingSpinner';

const PlayerDetailPage = () => {
  const { name } = useParams();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carga de datos
    setTimeout(() => {
      setPlayer({
        name: name,
        level: 80,
        class: 'Death Knight',
        race: 'Human',
        guild: 'Scourge',
        pvpRank: 'High Warlord',
        totalKills: 1247,
        achievements: 89,
        playTime: '45d 12h 30m',
        online: true,
        location: 'Dalaran'
      });
      setLoading(false);
    }, 1000);
  }, [name]);

  const getClassColor = (className) => {
    const classColors = {
      'Death Knight': 'text-red-400',
    };
    return classColors[className] || 'text-gray-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando jugador..." />
      </div>
    );
  }

  if (!player) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Jugador no encontrado</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="wow-card p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-red-700 rounded-lg flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {player.name.charAt(0)}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">{player.name}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`font-medium ${getClassColor(player.class)}`}>
                    {player.class}
                  </span>
                  <span className="text-gray-400">•</span>
                  <span className="text-gray-300">{player.race}</span>
                  <span className="text-gray-400">•</span>
                  <span className="text-yellow-400">Nivel {player.level}</span>
                </div>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-lg text-sm ${
              player.online 
                ? 'bg-green-500/20 text-green-400' 
                : 'bg-gray-500/20 text-gray-400'
            }`}>
              {player.online ? 'En línea' : 'Desconectado'}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-xl font-bold text-blue-400">{player.guild}</div>
              <div className="text-gray-400 text-sm">Guild</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-purple-400">{player.pvpRank}</div>
              <div className="text-gray-400 text-sm">Rango PvP</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-red-400">{player.totalKills}</div>
              <div className="text-gray-400 text-sm">Kills</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-yellow-400">{player.achievements}</div>
              <div className="text-gray-400 text-sm">Logros</div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="wow-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Información General</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Tiempo jugado:</span>
                <span className="text-white">{player.playTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Ubicación:</span>
                <span className="text-blue-400">{player.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Estado:</span>
                <span className={player.online ? 'text-green-400' : 'text-gray-400'}>
                  {player.online ? 'En línea' : 'Desconectado'}
                </span>
              </div>
            </div>
          </div>

          <div className="wow-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Estadísticas PvP</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">Kills totales:</span>
                <span className="text-red-400 font-medium">{player.totalKills}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Rango actual:</span>
                <span className="text-purple-400 font-medium">{player.pvpRank}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Honor points:</span>
                <span className="text-yellow-400 font-medium">25,847</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerDetailPage;