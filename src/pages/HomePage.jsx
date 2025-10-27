import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';
import { useConfig, useServerInfo, useFeature } from '../components/providers/ConfigProvider';
import { useServerData } from '../hooks/useServerData';
import LoadingSpinner from '../components/common/LoadingSpinner';

// Componente de partículas animadas
const AnimatedParticles = () => {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-yellow-400 opacity-30 magical-sparkle"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            animation: `float ${particle.duration}s ease-in-out infinite ${particle.delay}s`,
          }}
        />
      ))}
    </div>
  );
};

// Componente de estadística con animación
const StatCard = ({ icon, value, label, subtext, color = 'blue', loading = false, delay = 0 }) => (
  <div 
    className={`wow-card p-6 text-center transform transition-all duration-500 hover:scale-105 wow-stat-card wow-fade-in rarity-${color}`}
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className={`w-16 h-16 bg-${color}-500/20 rounded-full flex items-center justify-center mx-auto mb-4 ring-2 ring-${color}-500/30 wow-pulse`}>
      <span className="text-3xl">{icon}</span>
    </div>
    <div className={`text-3xl font-bold mb-2 wow-text-${color} transition-all duration-300 ${loading ? 'wow-loading' : ''}`}>
      {loading ? (
        <div className="wow-loading mx-auto"></div>
      ) : (
        <span className="wow-text-glow">{value}</span>
      )}
    </div>
    <div className="text-gray-300 font-medium">{label}</div>
    {subtext && (
      <div className="text-xs text-gray-500 mt-1">{subtext}</div>
    )}
  </div>
);

// Componente de característica del servidor
const FeatureCard = ({ icon, title, description, badgeText, badgeColor, delay = 0 }) => (
  <div 
    className="wow-card p-8 text-center transform transition-all duration-500 hover:scale-105 wow-fade-in"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className={`w-20 h-20 bg-${badgeColor}-500/20 rounded-full flex items-center justify-center mx-auto mb-6 ring-4 ring-${badgeColor}-500/30 wow-pulse`}>
      <span className="text-4xl">{icon}</span>
    </div>
    <h3 className={`text-2xl font-bold wow-text-${badgeColor} mb-4 wow-text-glow`}>{title}</h3>
    <p className="text-gray-300 mb-4 leading-relaxed">{description}</p>
    <div className={`bg-${badgeColor}-900/30 px-4 py-2 rounded-full inline-block border border-${badgeColor}-500/30`}>
      <span className={`wow-text-${badgeColor} font-semibold text-sm`}>{badgeText}</span>
    </div>
  </div>
);

// Componente principal HomePage
const HomePage = () => {
  // Hooks de configuración
  const { config, loading: configLoading, error: configError } = useConfig();
  const serverInfo = useServerInfo();
  const registrationEnabled = useFeature('registration');
  const pvpRankingsEnabled = useFeature('pvpRankings');
  const statisticsEnabled = useFeature('statistics');
  
  // Hook de datos del servidor
  const { 
    loading: serverLoading, 
    error: serverError, 
    getServerStats, 
    isServerOnline, 
    getUptimePercentage,
    refresh,
    lastUpdate 
  } = useServerData();

  const [showError, setShowError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Debug: Log estados para identificar problema
  useEffect(() => {
    console.log('HomePage Estados:', {
      configLoading,
      serverLoading,
      configError: !!configError,
      serverError: !!serverError,
      hasConfig: !!config
    });
  }, [configLoading, serverLoading, configError, serverError, config]);

  const stats = getServerStats();

  // Obtener jugadores online correctamente
  const onlinePlayers = stats.onlinePlayers || 0;
  const totalAccounts = stats.totalAccounts || 'N/A';
  const totalCharacters = stats.totalCharacters || 'N/A';
  const uptimePercentage = getUptimePercentage();

  // Animación de aparición
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Formatear números grandes
  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
  };

  // CLAVE: Solo mostrar loading si realmente está cargando la configuración
  if (configLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AnimatedParticles />
        <div className="fixed inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/30 to-black -z-10"></div>
        <div className="text-center relative z-10">
          <LoadingSpinner text="Cargando configuración del reino..." />
        </div>
      </div>
    );
  }

  // Error state solo para configuración crítica
  if (configError || !config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AnimatedParticles />
        <div className="fixed inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/30 to-black -z-10"></div>
        <div className="wow-card p-8 text-center max-w-md relative z-10">
          <div className="wow-text-horde text-xl mb-4">⚠️ Error al cargar configuración</div>
          <p className="text-gray-400 mb-4">{configError}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="wow-btn-primary"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  // PÁGINA PRINCIPAL - Renderizar siempre si hay configuración
  return (
    <div className={`min-h-screen relative transition-opacity duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Partículas animadas de fondo */}
      <AnimatedParticles />
      
      {/* Fondo con gradiente y textura */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/30 to-black -z-10"></div>
      <div className="fixed inset-0 opacity-10 -z-10" 
           style={{
             backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23333' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
           }}>
      </div>

      {/* Hero Section */}
      <section className="relative py-20 px-4 text-center">
        <div className="max-w-4xl mx-auto relative z-10">
          {/* Título principal con efectos épicos */}
          <div className="mb-8 wow-fade-in">
            <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-500 to-yellow-300 mb-4 drop-shadow-lg wow-text-glow">
              {config.server.name}
            </h1>
            <div className="text-3xl md:text-4xl wow-text-epic font-semibold mb-2 wow-fade-in" style={{animationDelay: '200ms'}}>
              {config.server.expansion}
            </div>
            <div className="text-lg wow-text-rare wow-fade-in" style={{animationDelay: '400ms'}}>
              Versión {config.server.version} • Servidor {config.server.type}
            </div>
          </div>

          {/* Descripción con marco épico */}
          <div className="wow-card p-6 mb-8 max-w-2xl mx-auto rarity-epic wow-fade-in" style={{animationDelay: '600ms'}}>
            <p className="text-xl text-gray-200 leading-relaxed mb-4">
              {serverInfo.description}
            </p>
            <div className="flex justify-center gap-6 text-sm flex-wrap">
              <span className="wow-text-uncommon flex items-center gap-1">
                ⚡ XP {config.server.rates.xp}
              </span>
              <span className="wow-text-rare flex items-center gap-1">
                💎 Drop {config.server.rates.drop}
              </span>
              <span className="wow-text-legendary flex items-center gap-1">
                🏆 Rep {config.server.rates.reputation}
              </span>
            </div>
          </div>

          {/* Estado del servidor mejorado */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-8">
            <div className={`flex items-center gap-3 px-6 py-3 rounded-full border-2 transition-all duration-500 wow-fade-in wow-pulse ${
              isServerOnline() 
                ? 'bg-green-600/20 border-green-500/50 shadow-lg status-online' 
                : 'bg-red-600/20 border-red-500/50 shadow-lg status-offline'
            }`} style={{animationDelay: '800ms'}}>
              <div className={`w-4 h-4 rounded-full animate-pulse ${
                isServerOnline() ? 'bg-green-400' : 'bg-red-400'
              }`}></div>
              <span className="font-bold text-lg">
                {isServerOnline() ? '🟢 SERVIDOR ONLINE' : '🔴 SERVIDOR OFFLINE'}
              </span>
            </div>
            
            <div className="text-center wow-fade-in" style={{animationDelay: '1000ms'}}>
              <div className="text-2xl font-bold text-white wow-text-glow">
                {formatNumber(onlinePlayers)} / {formatNumber(config.server.maxPlayers)}
              </div>
              <div className="text-gray-400 text-sm">Jugadores Activos</div>
            </div>
          </div>
          
          {/* Botones de acción con efectos */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8 wow-fade-in" style={{animationDelay: '1200ms'}}>
            {registrationEnabled && (
              <Link 
                to={ROUTES.REGISTER} 
                className="wow-btn-primary px-8 py-4 text-lg font-bold"
              >
                🆕 Crear Cuenta
              </Link>
            )}
            {pvpRankingsEnabled && (
              <Link 
                to={ROUTES.RANKINGS} 
                className="wow-btn-secondary px-8 py-4 text-lg font-bold"
              >
                🏆 Ver Rankings
              </Link>
            )}
          </div>

          {/* Información de conexión mejorada */}
          <div className="wow-card p-6 max-w-lg mx-auto rarity-rare wow-fade-in" style={{animationDelay: '1400ms'}}>
            <div className="wow-text-legendary font-bold mb-3 text-lg">
              📡 Información de Conexión
            </div>
            <div className="space-y-3">
              <div className="font-mono wow-text-uncommon text-lg bg-black/30 p-3 rounded border border-green-500/30">
                {serverInfo.realmlist}
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Puerto:</span>
                  <span className="wow-text-rare">{config.server.port}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Realm:</span>
                  <span className="wow-text-epic">{config.realm.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección de estadísticas mejorada */}
        {statisticsEnabled && (
          <section className="py-16 px-4">
            <div className="max-w-6xl mx-auto">
              {/* ... código del header sin cambios ... */}

              {/* Mostrar loading de stats solo en la sección específica */}
              {serverLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner text="Cargando estadísticas del servidor..." />
                </div>
              ) : serverError && showError ? (
                <div className="wow-card p-6 mb-8 max-w-md mx-auto text-center rarity-epic">
                  <div className="wow-text-horde mb-2">Error al cargar estadísticas</div>
                  <div className="text-gray-400 text-sm mb-4">{serverError}</div>
                  <button 
                    onClick={refresh}
                    className="wow-btn-secondary"
                  >
                    Reintentar
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                      icon="👥"
                      value={formatNumber(onlinePlayers)}
                      label="Jugadores Online"
                      subtext={`Max: ${formatNumber(config.server.maxPlayers)}`}
                      color="uncommon"
                      delay={0}
                      loading={serverLoading}
                    />
                    <StatCard
                      icon="🎮"
                      value={totalAccounts}
                      label="Cuentas Registradas"
                      color="epic"
                      delay={200}
                      loading={serverLoading}
                    />
                    <StatCard
                      icon="⚔️"
                      value={totalCharacters}
                      label="Personajes Creados"
                      color="rare"
                      delay={400}
                      loading={serverLoading}
                    />
                    <StatCard
                      icon="⏱️"
                      value={`${uptimePercentage}%`}
                      label="Uptime del Servidor"
                      color="legendary"
                      delay={600}
                      loading={serverLoading}
                    />
                  </div>

                  {/* Información adicional */}
                  <div className="mt-8 text-center">
                    {serverError && !showError && (
                      <button
                        onClick={() => setShowError(true)}
                        className="text-red-400 text-sm hover:text-red-300 transition-colors"
                      >
                        Mostrar errores de conexión
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        )}

      {/* Sección de características del servidor */}
        <section className="py-16 px-4 bg-gradient-to-r from-purple-900/20 to-blue-900/20 relative">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-center text-yellow-300 mb-12 wow-fade-in">⭐ Características del Reino</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard
                icon="⚔️"
                title="PvP Épico"
                description="Batallas épicas en campos de batalla balanceados y arenas competitivas con recompensas únicas y rankings globales."
                badgeText={`Servidor ${config.server.type}`}
                badgeColor="horde"
                delay={200}
              />
              
              <FeatureCard
                icon="🏰"
                title="PvE Desafiante"
                description="Mazmorras y raids con mecánicas mejoradas, encuentros épicos y recompensas legendarias que pondrán a prueba tu habilidad."
                badgeText={`Rates XP: ${config.server.rates.xp}`}
                badgeColor="epic"
                delay={400}
              />
              
              <FeatureCard
                icon="🌟"
                title="Comunidad Activa"
                description="Una comunidad vibrante con eventos especiales, torneos semanales y actividades que mantienen el mundo siempre vivo."
                badgeText={`${formatNumber(onlinePlayers)} Jugadores`}
                badgeColor="uncommon"
                delay={600}
              />
            </div>
          </div>
        </section>

    </div>
  );
};

export default HomePage;