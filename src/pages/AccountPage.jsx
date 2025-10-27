// src/pages/AccountPage.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { useFormValidation } from '../hooks/useFormValidation';
import { useToastContext as useToast } from '../components/common/ToastProvider';
import { validators } from '../utils/validators';
import { formatters } from '../utils/formatters';
import { getClassColor } from '../utils/classColors';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FormField } from '../components/common/FormField';
import { LoadingButton } from '../components/common/LoadingButton';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { characterService } from '../services/characterService';
import { useLocation } from 'react-router-dom';

const AccountPage = () => {
  const { 
    user, 
    loading: authLoading, 
    refreshProfile,
    changePassword,
    invalidateCache,
    getCacheStatus
  } = useAuth();
  
  const { showSuccess, showError } = useToast();
  const { loading: refreshLoading, execute } = useApi();
  const navigate = useNavigate();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const location = useLocation();

  // Estados separados para datos de la página
  const [characters, setCharacters] = useState([]);
  const [stats, setStats] = useState({});
  const [profileData, setProfileData] = useState(null);
  const [loadingCharacters, setLoadingCharacters] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(false);
  
  // Referencias para controlar peticiones concurrentes y navegación
  const abortControllerRef = useRef(null);
  const charactersAbortControllerRef = useRef(null);
  const isInitialLoadRef = useRef(true);
  const lastLocationKey = useRef(location.key);
  const isHandlingReturnRef = useRef(false);
  
  // Control de peticiones duplicadas
  const charactersRequestInProgressRef = useRef(false);
  const profileRequestInProgressRef = useRef(false);
  const lastCharactersRequestTimeRef = useRef(0);
  const lastProfileRequestTimeRef = useRef(0);
  const REQUEST_COOLDOWN = 2000; // 2 segundos entre peticiones
  const mountedRef = useRef(true);

  // Mapeos para convertir IDs a nombres
const RACE_NAMES = {
  1: 'Humano',
  2: 'Orco', 
  3: 'Enano',
  4: 'Elfo de la Noche',
  5: 'No-muerto',
  6: 'Tauren',
  7: 'Gnomo',
  8: 'Trol',
  10: 'Elfo de Sangre',
  11: 'Draenei'
};

const CLASS_NAMES = {
  1: 'Guerrero',
  2: 'Paladín', 
  3: 'Cazador',
  4: 'Pícaro',
  5: 'Sacerdote',
  6: 'Caballero de la Muerte',
  7: 'Chamán',
  8: 'Mago',
  9: 'Brujo',
  11: 'Druida'
};

const GENDER_NAMES = {
  0: 'Masculino',
  1: 'Femenino'
};

// Funciones helper para obtener nombres
const getDisplayRaceName = (character) => {
  return character.race_name || RACE_NAMES[character.race] || `Raza ${character.race}`;
};

const getDisplayClassName = (character) => {
  return character.class_name || CLASS_NAMES[character.class] || `Clase ${character.class}`;
};

const getDisplayGenderName = (character) => {
  return character.gender_name || GENDER_NAMES[character.gender] || 'Desconocido';
};

  // Función para obtener datos del perfil por separado
  const loadProfileData = useCallback(async (options = {}) => {
    const { 
      silent = false, 
      force = false,
      reason = 'unknown'
    } = options;
    
    console.log('loadProfileData called with:', { silent, force, reason });
    
    if (!mountedRef.current) {
      return { success: false, cancelled: true };
    }

    const now = Date.now();
    if (!force && (now - lastProfileRequestTimeRef.current) < REQUEST_COOLDOWN) {
      console.log('Profile request blocked by cooldown');
      return { success: false, cooldown: true };
    }

    if (profileRequestInProgressRef.current && !force) {
      console.log('Profile request already in progress, skipping');
      return { success: false, inProgress: true };
    }

    profileRequestInProgressRef.current = true;
    lastProfileRequestTimeRef.current = now;

    try {
      if (!silent) setLoadingProfile(true);

      console.log('Loading profile data from context...');
      
      const result = await refreshProfile({ 
        force: force,
        reason: reason
      });
      
      if (!mountedRef.current) {
        return { success: false, cancelled: true };
      }

      if (result.success && result.data) {
        console.log('Profile data loaded successfully');
        setProfileData(result.data);
        
        return { 
          success: true, 
          data: result.data,
          fromCache: result.fromCache
        };
      } else {
        throw new Error(result.error || 'Failed to load profile data');
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
      
      if (!silent && mountedRef.current) {
        showError('Error al cargar datos del perfil: ' + error.message);
      }
      
      return { success: false, error };
    } finally {
      if (mountedRef.current) {
        if (!silent) setLoadingProfile(false);
      }
      profileRequestInProgressRef.current = false;
    }
  }, [refreshProfile, showError]);

  // Función para obtener personajes por separado
  const loadCharactersData = useCallback(async (options = {}) => {
    const { 
      silent = false, 
      force = false,
      reason = 'unknown'
    } = options;
    
    console.log('loadCharactersData called with:', { silent, force, reason });
    
    if (!mountedRef.current) {
      return { success: false, cancelled: true };
    }

    const now = Date.now();
    if (!force && (now - lastCharactersRequestTimeRef.current) < REQUEST_COOLDOWN) {
      console.log('Characters request blocked by cooldown');
      return { success: false, cooldown: true };
    }

    if (charactersRequestInProgressRef.current && !force) {
      console.log('Characters request already in progress, skipping');
      return { success: false, inProgress: true };
    }

    charactersRequestInProgressRef.current = true;
    lastCharactersRequestTimeRef.current = now;

    if (charactersAbortControllerRef.current) {
      charactersAbortControllerRef.current.abort();
    }

    charactersAbortControllerRef.current = new AbortController();
    const signal = charactersAbortControllerRef.current.signal;

    try {
      if (!silent) setLoadingCharacters(true);

      console.log('Fetching characters data directly from API...');
      
      const charactersResponse = await characterService.getMyCharacters();
      
      if (!mountedRef.current) {
        return { success: false, cancelled: true };
      }
      
      if (signal.aborted) {
        return { success: false, cancelled: true };
      }

      if (charactersResponse.success) {
        console.log('Characters fetched successfully:', {
          charactersCount: charactersResponse.data.length
        });
        
        const charactersData = charactersResponse.data || [];
        
        // Calcular estadísticas localmente basadas en los personajes
        const statsData = calculateStatsFromCharacters(charactersData);
        
        const newCharacters = Array.isArray(charactersData) ? [...charactersData] : [];
        const newStats = statsData ? {...statsData} : {};
        
        setCharacters(newCharacters);
        setStats(newStats);
        
        console.log('Characters state updated successfully');
        
        return { 
          success: true, 
          charactersData: newCharacters, 
          statsData: newStats,
          fromAPI: true
        };
      } else {
        throw new Error(charactersResponse.error || 'Failed to fetch characters');
      }
    } catch (error) {
      if (error.name === 'AbortError' || signal.aborted || !mountedRef.current) {
        console.log('Characters request cancelled or component unmounted');
        return { success: false, cancelled: true };
      }

      console.error('Error loading characters data:', error);
      
      if (!silent && mountedRef.current) {
        showError('Error al cargar personajes: ' + error.message);
      }
      
      return { success: false, error };
    } finally {
      if (mountedRef.current) {
        if (!silent) setLoadingCharacters(false);
      }
      charactersRequestInProgressRef.current = false;
    }
  }, [showError]);

  // Función para calcular estadísticas basadas en los personajes
  const calculateStatsFromCharacters = useCallback((charactersData) => {
    if (!Array.isArray(charactersData) || charactersData.length === 0) {
      return {
        character_count: 0,
        highest_level: 0,
        average_level: 0,
        total_played_time: 0,
        online_count: 0
      };
    }

    const onlineCount = charactersData.filter(char => char.online).length;
    const levels = charactersData.map(char => char.level || 1);
    const highestLevel = Math.max(...levels);
    const averageLevel = levels.reduce((sum, level) => sum + level, 0) / levels.length;
    const totalPlayedTime = charactersData.reduce((sum, char) => {
      return sum + (char.totaltime || 0);
    }, 0);

    return {
      character_count: charactersData.length,
      highest_level: highestLevel,
      average_level: averageLevel,
      total_played_time: totalPlayedTime,
      online_count: onlineCount
    };
  }, []);

  // Carga inicial separada de datos
  useEffect(() => {
    if (!user || authLoading || !isInitialLoadRef.current) {
      return;
    }

    console.log('Loading initial data (separated approach)...');
    isInitialLoadRef.current = false;
    
    // Cargar datos del perfil y personajes por separado
    const loadInitialData = async () => {
      try {
        // 1. Primero cargar datos básicos del perfil
        console.log('Loading profile data...');
        await loadProfileData({ 
          silent: true, 
          reason: 'initial_profile_load' 
        });

        // 2. Luego cargar personajes por separado
        console.log('Loading characters data...');
        await loadCharactersData({ 
          silent: true, 
          reason: 'initial_characters_load' 
        });

        console.log('Initial data loading completed');
      } catch (error) {
        console.error('Error during initial data loading:', error);
      }
    };

    loadInitialData();
  }, [user, authLoading, loadProfileData, loadCharactersData]);

  // Debug de personajes
  useEffect(() => {
    if (characters && characters.length > 0) {
      console.log('=== FRONTEND CHARACTER DEBUG ===');
      characters.forEach((character, index) => {
        console.log(`Character ${index}:`, {
          name: character.name,
          guid: character.guid,
          race: character.race,
          class: character.class,
          race_name: character.race_name,
          class_name: character.class_name,
          Level: character.Level,
          Class: character.Class,
          allKeys: Object.keys(character)
        });
      });
      console.log('=== END FRONTEND DEBUG ===');
    }
  }, [characters]);

  // Manejar regreso desde crear personaje
  useEffect(() => {
    const locationChanged = location.key !== lastLocationKey.current;
    lastLocationKey.current = location.key;

    if (location.state?.fromCreateCharacter && locationChanged && !isHandlingReturnRef.current) {
      console.log('Detected return from character creation - refreshing characters');
      isHandlingReturnRef.current = true;
      
      // Refrescar solo los personajes después de crear uno
      loadCharactersData({ 
        silent: false,
        force: true,
        reason: 'character_created'
      })
        .then(() => {
          if (mountedRef.current) {
            console.log('Characters refreshed after creation');
            showSuccess('Personaje creado exitosamente - lista actualizada');
          }
        })
        .catch((error) => {
          console.error('Error refreshing characters after creation:', error);
        })
        .finally(() => {
          isHandlingReturnRef.current = false;
          if (mountedRef.current) {
            window.history.replaceState({}, '', location.pathname);
          }
        });
    }
  }, [location.state, location.key, loadCharactersData, showSuccess]);

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      console.log('AccountPage unmounting...');
      mountedRef.current = false;
      charactersRequestInProgressRef.current = false;
      profileRequestInProgressRef.current = false;
      
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (charactersAbortControllerRef.current) {
        charactersAbortControllerRef.current.abort();
      }
    };
  }, []);

  // Effect para marcar el componente como montado
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const navigateToCreate = () => {
    navigate('/create-character', { 
      state: { 
        fromAccount: true,
        returnToAccount: true
      } 
    });
  };

  // Form validation para cambio de contraseña
  const passwordValidation = useFormValidation(
    {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: ''
    },
    {
      currentPassword: [validators.required('La contraseña actual es requerida')],
      newPassword: [
        validators.required('La nueva contraseña es requerida'),
        validators.minLength(6, 'La contraseña debe tener al menos 6 caracteres')
      ],
      confirmNewPassword: [
        validators.required('Confirma la nueva contraseña'),
        validators.passwordMatch('newPassword', 'Las contraseñas no coinciden')
      ]
    }
  );

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (!passwordValidation.validate()) {
      showError('Por favor corrige los errores en el formulario');
      return;
    }

    await execute(
      () => changePassword(
        passwordValidation.values.currentPassword,
        passwordValidation.values.newPassword,
        passwordValidation.values.confirmNewPassword
      ),
      {
        onSuccess: () => {
          showSuccess('Contraseña cambiada exitosamente');
          setShowPasswordModal(false);
          passwordValidation.reset();
        },
        onError: (error) => {
          showError(`Error al cambiar contraseña: ${error.message}`);
        }
      }
    );
  };

  // Función para eliminar personaje
// Updated handleDeleteCharacter function for AccountPage.jsx
const handleDeleteCharacter = async () => {
  if (!selectedCharacter || charactersRequestInProgressRef.current) return;

  console.log('=== CHARACTER DELETE DEBUG ===');
  console.log('selectedCharacter:', selectedCharacter);
  console.log('selectedCharacter.guid:', selectedCharacter.guid, typeof selectedCharacter.guid);
  
  if (!selectedCharacter.guid || 
      selectedCharacter.guid === 'undefined' || 
      selectedCharacter.guid === undefined || 
      selectedCharacter.guid === null ||
      isNaN(Number(selectedCharacter.guid))) {
    console.error('CRITICAL ERROR: Invalid character GUID detected:', selectedCharacter.guid);
    showError('Error: ID de personaje inválido. Por favor, recarga la página e intenta de nuevo.');
    setShowDeleteModal(false);
    setSelectedCharacter(null);
    return;
  }

  const characterGuid = selectedCharacter.guid;
  console.log('Starting character deletion for GUID:', characterGuid, 'Name:', selectedCharacter.name);

  await execute(
    async () => {
      console.log('About to call characterService.deleteCharacter with GUID:', characterGuid);
      const result = await characterService.deleteCharacter(characterGuid);
      console.log('characterService.deleteCharacter result:', result);
      return result;
    },
    {
      onSuccess: async (response) => {
        console.log('Delete response received:', response);
        
        // Check if the response indicates success
        if (response && response.success) {
          const cleanupInfo = response.cleanup || {};
          const itemsDeleted = cleanupInfo.itemsDeleted || 0;
          const inventoryDeleted = cleanupInfo.inventoryEntriesDeleted || 0;
          
          let successMessage = `${selectedCharacter.name} ha sido eliminado exitosamente`;
          
          if (itemsDeleted > 0 || inventoryDeleted > 0) {
            const details = [];
            if (itemsDeleted > 0) details.push(`${itemsDeleted} objetos`);
            if (inventoryDeleted > 0) details.push(`${inventoryDeleted} entradas de inventario`);
            
            if (details.length > 0) {
              successMessage += ` junto con ${details.join(' y ')}`;
            }
          }
          
          showSuccess(successMessage);
          console.log('Character deletion successful, cleanup details:', cleanupInfo);
          
          setShowDeleteModal(false);
          setSelectedCharacter(null);
          
          // Actualización optimista inmediata
          setCharacters(prevCharacters => {
            const filteredCharacters = prevCharacters.filter(char => {
              return String(char.guid) !== String(characterGuid);
            });
            console.log('Updated characters list, removed character with GUID:', characterGuid);
            console.log('Previous count:', prevCharacters.length, 'New count:', filteredCharacters.length);
            return filteredCharacters;
          });
          
          setStats(prevStats => ({
            ...prevStats,
            character_count: Math.max(0, (prevStats.character_count || 0) - 1),
          }));
          
          // Refrescar datos de personajes para sincronizar con el servidor
          try {
            console.log('Character deleted, refreshing characters data...');
            await loadCharactersData({ 
              silent: true, 
              force: true,
              reason: 'character_deleted_sync'
            });
            console.log('Characters refresh after deletion completed successfully');
          } catch (error) {
            console.error('Error refreshing characters after deletion:', error);
            showError('Personaje eliminado pero algunos datos pueden no estar actualizados. Recarga la página si es necesario.');
          }
          
        } else {
          // Handle the case where the service returned success: false
          const errorMessage = response?.message || 'No se pudo eliminar el personaje';
          console.error('Service indicated deletion failure:', response);
          
          // Show the service's error message in toast
          showError(errorMessage);
          
          setShowDeleteModal(false);
          setSelectedCharacter(null);
        }
      },
      onError: (error) => {
        // This should now rarely be called since the service returns error objects instead of throwing
        console.error('=== UNEXPECTED DELETE CHARACTER ERROR ===', error);
        
        let errorMessage = 'Error inesperado al eliminar el personaje';
        
        if (error.message) {
          errorMessage = error.message;
        }
        
        showError(errorMessage);
        
        setShowDeleteModal(false);
        setSelectedCharacter(null);
      }
    }
  );
};

  // Función para refrescar manualmente
  const handleManualRefresh = async () => {
    if (charactersRequestInProgressRef.current || loadingCharacters || 
        profileRequestInProgressRef.current || loadingProfile) {
      console.log('Refresh already in progress, ignoring');
      return;
    }

    console.log('Manual refresh button clicked');
    
    invalidateCache('manual_refresh');
    
    try {
      // Refrescar ambos tipos de datos por separado
      const [profileResult, charactersResult] = await Promise.allSettled([
        loadProfileData({ 
          silent: false,
          force: true,
          reason: 'manual_profile_refresh'
        }),
        loadCharactersData({ 
          silent: false,
          force: true,
          reason: 'manual_characters_refresh'
        })
      ]);

      // Verificar resultados
      const profileSuccess = profileResult.status === 'fulfilled' && profileResult.value.success;
      const charactersSuccess = charactersResult.status === 'fulfilled' && charactersResult.value.success;

      if (profileSuccess && charactersSuccess) {
        showSuccess('Todos los datos actualizados exitosamente');
      } else if (profileSuccess || charactersSuccess) {
        showSuccess('Datos parcialmente actualizados - algunos datos pueden no estar disponibles');
      } else {
        showError('Error al actualizar los datos');
      }
    } catch (error) {
      console.error('Error during manual refresh:', error);
      showError('Error al refrescar los datos');
    }
  };

  const openDeleteModal = (character) => {
    setSelectedCharacter(character);
    setShowDeleteModal(true);
  };

  // Loading state
  if (authLoading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando información de cuenta..." />
      </div>
    );
  }

  // Error state
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="wow-card p-8 max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">
              Acceso Requerido
            </h2>
            <p className="text-gray-400 mb-6">
              Debes iniciar sesión para ver tu cuenta.
            </p>
            <LoadingButton
              onClick={() => navigate('/login')}
              className="wow-btn-primary"
            >
              Iniciar Sesión
            </LoadingButton>
          </div>
        </div>
      </div>
    );
  }

  // Usar profileData si está disponible, sino usar user
  const displayUser = profileData || user;

  return (
    <ErrorBoundary>
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header de la cuenta */}
          <div className="wow-card p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">
                    {displayUser.username?.charAt(0).toUpperCase() || '?'}
                  </span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">{displayUser.username}</h1>
                  <p className="text-gray-400">
                    Miembro desde {formatters.date(displayUser.joindate)}
                  </p>
                  <div className="flex items-center gap-4 mt-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      stats.online_count > 0 
                        ? 'bg-green-900/50 text-green-400 border border-green-500/30' 
                        : 'bg-gray-900/50 text-gray-400 border border-gray-500/30'
                    }`}>
                      {stats.online_count > 0 ? '🟢 En línea' : '⚪ Desconectado'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                {(loadingCharacters || loadingProfile) && (
                  <div className="text-blue-400 text-sm flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                    {loadingCharacters && loadingProfile ? 'Actualizando todo...' :
                     loadingCharacters ? 'Actualizando personajes...' : 'Actualizando perfil...'}
                  </div>
                )}
                
                <button
                  onClick={handleManualRefresh}
                  className="wow-btn-secondary text-sm px-3 py-2 flex items-center gap-2"
                  title="Refrescar datos"
                  disabled={loadingCharacters || loadingProfile}
                >
                  <span className={`${loadingCharacters || loadingProfile ? 'animate-spin' : ''}`}>🔄</span>
                  Refrescar
                </button>
              </div>
            </div>

            {/* Estadísticas principales */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-400 mb-1">
                  {formatters.number(stats.character_count || 0)}
                </div>
                <div className="text-gray-400 text-sm">Personajes</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400 mb-1">
                  {formatters.playTime(displayUser.totaltime || 0)}
                </div>
                <div className="text-gray-400 text-sm">Tiempo Total</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-400 mb-1">
                  {stats.highest_level || 0}
                </div>
                <div className="text-gray-400 text-sm">Nivel Máximo</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400 mb-1">
                  {Math.round(stats.average_level || 0)}
                </div>
                <div className="text-gray-400 text-sm">Nivel Promedio</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* Panel principal - Personajes */}
            <div className="xl:col-span-3">
              <div className="wow-card p-6 mb-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Mis Personajes ({characters.length})
                      {loadingCharacters && (
                        <span className="ml-2 text-blue-400 text-sm">
                          <div className="inline-block w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                        </span>
                      )}
                    </h2>
                    {characters.length > 0 && (
                      <p className="text-gray-400 mt-1">
                        Tiempo total jugado: {formatters.playTime(stats.total_played_time)}
                      </p>
                    )}
                  </div>
 
                </div>
                
                {loadingCharacters && characters.length === 0 ? (
                  <div className="text-center py-16">
                    <LoadingSpinner size="large" text="Cargando personajes..." />
                  </div>
                ) : characters.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="text-8xl mb-6">⚔️</div>
                    <h3 className="text-2xl font-bold text-white mb-4">
                      ¡Tu aventura comienza aquí!
                    </h3>
                    <p className="text-gray-400 mb-8 text-lg max-w-md mx-auto">
                      No tienes personajes aún. Crea tu primer héroe y descubre los misterios de Azeroth.
                    </p>
                    <button
                      onClick={navigateToCreate}
                      className="wow-btn-primary text-lg px-8 py-3 inline-flex items-center gap-3"
                    >
                      ⚡ Crear Mi Primer Personaje
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {characters.map((character, index) => (
                      <div 
                        key={character.guid || index} 
                        className="flex items-center justify-between p-6 bg-gray-800/40 rounded-lg hover:bg-gray-800/60 transition-all duration-200 border border-gray-700/50 hover:border-gray-600/50 group"
                      >
                        <div className="flex items-center gap-6">
                         <div className="relative">
                            <div className="w-16 h-16 bg-gradient-to-br from-gray-600 to-gray-800 rounded-lg flex items-center justify-center border-2 border-gray-600">
                              <span className="text-white font-bold text-2xl">
                                {character.name?.charAt(0) || '?'}
                              </span>
                            </div>
                            <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full border-2 border-gray-800 ${
                              character.online 
                                ? 'bg-green-500 animate-pulse' 
                                : 'bg-gray-500'
                            }`}></div>
                          </div>
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-xl font-bold text-white">
                                {character.name || 'Nombre desconocido'}
                              </h3>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                character.online 
                                  ? 'bg-green-900/50 text-green-400 border border-green-500/30' 
                                  : 'bg-gray-900/50 text-gray-400 border border-gray-500/30'
                              }`}>
                                {character.online ? '🟢 En línea' : '⚪ Desconectado'}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm">
                              <div className={`px-3 py-1 rounded-full border font-medium ${getClassColor(character.class)} border-current/30 bg-current/10`}>
                                {getDisplayClassName(character)}
                              </div>
                              <div className="px-3 py-1 rounded-full border border-gray-600 bg-gray-800/50 text-gray-300">
                                {getDisplayRaceName(character)}
                              </div>
                              <div className="px-3 py-1 rounded-full border border-gray-600 bg-gray-800/50 text-gray-300">
                                {getDisplayGenderName(character)}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm  rounded-lg px-3 py-2">
                              <span className="text-gray-400">
                                <span className="text-gray-500">⏱️</span> {character.played_time_formatted || character.totaltime_formatted || '0m'}
                              </span>
                              <div className="w-px h-4 bg-gray-600"></div>
                              <span className="text-yellow-400 font-medium">
                                <span className="text-yellow-500">💰</span> {character.money_formatted || '0c'}
                              </span>
                              {character.zone_name && (
                                <>
                                  <div className="w-px h-4 bg-gray-600"></div>
                                  <span className="text-blue-400">
                                    <span className="text-blue-500">📍</span> {character.zone_name}
                                  </span>
                                </>
                              )}
                            </div>
                            
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-yellow-400 mb-1">
                              {character.level || 1}
                            </div>
                            <div className="text-xs text-gray-400 uppercase tracking-wide">
                              Nivel
                            </div>
                          </div>
                          
                          {/* Botones de acción */}
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => navigate(`/armory/default-realm/${character.name}`)}
                              className="p-2 text-gray-400 hover:text-blue-400 transition-colors rounded-lg hover:bg-gray-700/50"
                              title="Ver armory"
                            >
                              👁️
                            </button>
                            <button
                              onClick={() => openDeleteModal(character)}
                              className="p-2 text-gray-400 hover:text-red-400 transition-colors rounded-lg hover:bg-gray-700/50"
                              title="Eliminar personaje"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                  </div>
                )}
              </div>

              {/* Información de la cuenta */}
              <div className="wow-card p-6">
                <h2 className="text-xl font-bold text-white mb-6">Información de la Cuenta</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Nombre de Usuario
                      </label>
                      <div className="text-white font-medium text-lg">{displayUser.username}</div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Email
                      </label>
                      <div className="text-white">{displayUser.email || 'No especificado'}</div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Expansión
                      </label>
                      <div className="text-blue-400 font-medium">
                        {displayUser.expansion === 2 ? '❄️ Wrath of the Lich King' : 
                         displayUser.expansion === 1 ? '🔥 The Burning Crusade' : 
                         '🏰 Classic'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Último acceso
                      </label>
                      <div className="text-green-400 font-medium">
                        {formatters.date(displayUser.joindate)}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-400 mb-2">
                        Estado de la cuenta
                      </label>
                      <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-900/50 text-green-400 border border-green-500/30">
                        ✅ Activa
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-700">
                  <button 
                    onClick={() => setShowPasswordModal(true)}
                    className="wow-btn-primary"
                  >
                    🔒 Cambiar Contraseña
                  </button>
                </div>
              </div>
            </div>

            {/* Panel lateral */}
            <div className="space-y-6">
              {/* Estadísticas detalladas */}
              <div className="wow-card p-6">
                <h2 className="text-lg font-bold text-white mb-4">📊 Estadísticas</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Personajes totales:</span>
                    <span className="text-white font-bold">{stats.character_count || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Nivel más alto:</span>
                    <span className="text-yellow-400 font-bold">{stats.highest_level || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Nivel promedio:</span>
                    <span className="text-blue-400 font-bold">
                      {Math.round(stats.average_level || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">Tiempo jugado:</span>
                    <span className="text-green-400 font-bold">
                      {formatters.playTime(stats.total_played_time || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">En línea ahora:</span>
                    <span className={stats.online_count > 0 ? "text-green-400" : "text-gray-400"}>
                      <span className="font-bold">{stats.online_count || 0}</span>
                      <span className="text-sm ml-1">
                        personaje{(stats.online_count || 0) !== 1 ? 's' : ''}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Resumen rápido */}
              {characters.length > 0 && (
                <div className="wow-card p-6">
                  <h2 className="text-lg font-bold text-white mb-4">📋 Resumen</h2>
                  <div className="space-y-3 text-sm">
                    <div className="text-gray-400">
                      Has creado <span className="text-white font-medium">{characters.length}</span> personaje{characters.length !== 1 ? 's' : ''} y has jugado un total de <span className="text-green-400 font-medium">{formatters.playTime(stats.total_played_time || 0)}</span>.
                    </div>
                    {(stats.highest_level || 0) > 0 && (
                      <div className="text-gray-400">
                        Tu personaje de mayor nivel ha alcanzado el nivel <span className="text-yellow-400 font-medium">{stats.highest_level}</span>.
                      </div>
                    )}
                    {(stats.online_count || 0) > 0 && (
                      <div className="text-gray-400">
                        Actualmente tienes <span className="text-green-400 font-medium">{stats.online_count}</span> personaje{stats.online_count !== 1 ? 's' : ''} conectado{stats.online_count !== 1 ? 's' : ''}.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Acciones rápidas */}
              <div className="wow-card p-6">
                <h3 className="text-lg font-bold text-white mb-4">⚡ Acciones</h3>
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
            </div>
          </div>
        </div>

        {/* Modal de cambio de contraseña */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="wow-card p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-bold text-white mb-6">🔒 Cambiar Contraseña</h3>
              
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="w-full">
                  <FormField
                    label="Contraseña actual"
                    name="currentPassword"
                    type="password"
                    value={passwordValidation.values.currentPassword}
                    onChange={passwordValidation.handleChange}
                    onBlur={passwordValidation.handleBlur}
                    error={passwordValidation.errors.currentPassword}
                    touched={passwordValidation.touched.currentPassword}
                    required
                    placeholder="Ingresa tu contraseña actual"
                    className="w-full"
                  />
                </div>
                
                <div className="w-full">
                  <FormField
                    label="Nueva contraseña"
                    name="newPassword"
                    type="password"
                    value={passwordValidation.values.newPassword}
                    onChange={passwordValidation.handleChange}
                    onBlur={passwordValidation.handleBlur}
                    error={passwordValidation.errors.newPassword}
                    touched={passwordValidation.touched.newPassword}
                    required
                    placeholder="Mínimo 6 caracteres"
                    className="w-full"
                  />
                </div>
                
                <div className="w-full">
                  <FormField
                    label="Confirmar nueva contraseña"
                    name="confirmNewPassword"
                    type="password"
                    value={passwordValidation.values.confirmNewPassword}
                    onChange={passwordValidation.handleChange}
                    onBlur={passwordValidation.handleBlur}
                    error={passwordValidation.errors.confirmNewPassword}
                    touched={passwordValidation.touched.confirmNewPassword}
                    required
                    placeholder="Repite la nueva contraseña"
                    className="w-full" 
                  />
                </div>
                
                <div className="flex gap-4 pt-4">
                  <LoadingButton
                    type="submit"
                    loading={refreshLoading}
                    loadingText="Cambiando..."
                    className="wow-btn-primary flex-1 w-full"
                  >
                    Cambiar Contraseña
                  </LoadingButton>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordModal(false);
                      passwordValidation.reset();
                    }}
                    className="wow-btn-secondary flex-1 w-full" 
                    disabled={refreshLoading}
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal de confirmación de eliminación */}
        {showDeleteModal && selectedCharacter && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="wow-card p-6 max-w-md w-full">
              <h3 className="text-xl font-bold text-white mb-4">
                ⚠️ Eliminar Personaje
              </h3>
              <div className="mb-6">
                <p className="text-gray-300 mb-4">
                  ¿Estás seguro de que quieres eliminar a <span className="font-bold text-red-400">{selectedCharacter.name}</span>?
                </p>
                <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4">
                  <div className="text-red-400 text-sm">
                    <p className="font-bold mb-2">⚠️ Esta acción es permanente y no se puede deshacer:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Se perderá todo el progreso del personaje</li>
                      <li>Se eliminarán todos los objetos y oro</li>
                      <li>No podrás recuperar este personaje después</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-4">
                <LoadingButton
                  onClick={handleDeleteCharacter}
                  loading={refreshLoading}
                  loadingText="Eliminando..."
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors"
                >
                  Sí, Eliminar
                </LoadingButton>
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedCharacter(null);
                  }}
                  className="wow-btn-secondary flex-1"
                  disabled={refreshLoading}
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default AccountPage;