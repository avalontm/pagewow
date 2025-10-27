import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { LoadingButton } from '../components/common/LoadingButton';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { starterPackService } from '../services/starterPackService';
import { api, API_ENDPOINTS } from '../config/api';

// Importar componentes separados
import { BasicConfigTab } from '../components/starterpack/BasicConfigTab';
import { LocationConfigTab } from '../components/starterpack/LocationConfigTab';
import { ItemsConfigTab } from '../components/starterpack/ItemsConfigTab';
import { EquipmentConfigTab } from '../components/starterpack/EquipmentConfigTab';
import { AddItemModal } from '../components/starterpack/AddItemModal';
import { ClassEquipmentTab } from '../components/starterpack/ClassEquipmentTab';

const AdminStarterPackPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { showSuccess, showError } = useToast();
  
  // Estado para la configuración del starter pack
  const [config, setConfig] = useState({
    enabled: true,
    level: 1,
    gold: 0,
    silver: 0,
    copper: 100,
    startingLocation: {
      map: 0,
      zone: 12,
      x: -8949.95,
      y: -132.493,
      z: 83.5312,
      o: 0
    },
    items: [],
    equipment: []
  });

  // Estados para formularios
  const [newItem, setNewItem] = useState({
    id: '',
    quantity: 1,
    category: 'consumable'
  });

  const [newEquipment, setNewEquipment] = useState({
    id: '',
    slot: 'head',
    enchant: '',
    gems: []
  });

  // Estados para UI
  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showEquipmentModal, setShowEquipmentModal] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  
  const mountedRef = useRef(true);

  // Ubicaciones predefinidas
  const startingLocations = {
    'Elwynn Forest (Human)': { map: 0, zone: 12, x: -8949.95, y: -132.493, z: 83.5312, o: 0 },
    'Dun Morogh (Dwarf/Gnome)': { map: 0, zone: 1, x: -6240.32, y: 331.033, z: 382.758, o: 6.177 },
    'Teldrassil (Night Elf)': { map: 1, zone: 141, x: 10311.3, y: 832.463, z: 1326.41, o: 5.69632 },
    'Durotar (Orc/Troll)': { map: 1, zone: 14, x: -618.518, y: -4251.67, z: 38.718, o: 4.50295 },
    'Mulgore (Tauren)': { map: 1, zone: 215, x: -2917.58, y: -257.98, z: 52.9968, o: 0.20944 },
    'Tirisfal Glades (Undead)': { map: 0, zone: 85, x: 1676.71, y: 1678.31, z: 121.67, o: 2.70526 },
    'Eversong Woods (Blood Elf)': { map: 530, zone: 3431, x: 10311.3, y: -6357.29, z: 12.8362, o: 5.31605 },
    'Azuremyst Isle (Draenei)': { map: 530, zone: 3524, x: -3961.64, y: -13931.2, z: 100.615, o: 2.08364 },
    'Shattrath City': { map: 530, zone: 3703, x: -1838.16, y: 5301.79, z: -12.428, o: 5.95157 },
    'Dalaran': { map: 571, zone: 4395, x: 5804.15, y: 624.771, z: 647.767, o: 1.64061 }
  };

  // Slots de equipamiento
  const equipmentSlots = {
    'head': 'Cabeza',
    'neck': 'Cuello',
    'shoulder': 'Hombros',
    'body': 'Camisa',
    'chest': 'Pecho',
    'waist': 'Cintura',
    'legs': 'Piernas',
    'feet': 'Pies',
    'wrists': 'Muñecas',
    'hands': 'Manos',
    'finger1': 'Anillo 1',
    'finger2': 'Anillo 2',
    'trinket1': 'Baratija 1',
    'trinket2': 'Baratija 2',
    'back': 'Espalda',
    'mainhand': 'Mano Principal',
    'offhand': 'Mano Secundaria',
    'ranged': 'A Distancia',
    'tabard': 'Tabardo'
  };

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

 // Cargar configuración inicial
  useEffect(() => {
  if (!user || authLoading || dataLoaded) return;

  const loadConfig = async () => {
    console.log('🔄 Iniciando carga de configuración de starter pack...');
    
    try {
      setLoading(true);
      
      // Intentar con starterPackService primero
      let result;
      
      if (starterPackService && typeof starterPackService.getConfig === 'function') {
        console.log('📦 Usando starterPackService para obtener configuración...');
        result = await starterPackService.getConfig();
        console.log('📦 Respuesta del servicio:', result);
      } else {
        console.log('🌐 Usando API directa para obtener configuración...');
        // Fallback a API directa
        const response = await fetch(API_ENDPOINTS.ADMIN.STARTER_PACK.GET_CONFIG, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${user.token}`,
            'Content-Type': 'application/json'
          }
        });

        console.log('🌐 Status de respuesta:', response.status);
        const apiData = await response.json();
        console.log('🌐 Respuesta de API directa:', apiData);

        result = {
          success: response.ok,
          data: apiData.data || apiData,
          message: apiData.message
        };
      }

      if (result.success && result.data) {
        // Procesar y normalizar los datos de la API
        const apiConfig = result.data;
        
        const normalizedConfig = {
          enabled: apiConfig.enabled ?? true,
          level: parseInt(apiConfig.level) || 1,
          gold: parseInt(apiConfig.gold) || 0,
          silver: parseInt(apiConfig.silver) || 0,
          copper: parseInt(apiConfig.copper) || 100,
          startingLocation: {
            map: parseInt(apiConfig.startingLocation?.map) || 0,
            zone: parseInt(apiConfig.startingLocation?.zone) || 12,
            x: parseFloat(apiConfig.startingLocation?.x) || -8949.95,
            y: parseFloat(apiConfig.startingLocation?.y) || -132.493,
            z: parseFloat(apiConfig.startingLocation?.z) || 83.5312,
            o: parseFloat(apiConfig.startingLocation?.o) || 0
          },
          items: Array.isArray(apiConfig.items) ? apiConfig.items.map(item => ({
            id: parseInt(item.id),
            quantity: parseInt(item.quantity) || 1,
            category: item.category || 'consumable'
          })) : [],
          equipment: Array.isArray(apiConfig.equipment) ? apiConfig.equipment.map(equip => ({
            id: parseInt(equip.id),
            slot: equip.slot || 'head',
            enchant: equip.enchant ? parseInt(equip.enchant) : null,
            gems: Array.isArray(equip.gems) ? equip.gems.map(gem => parseInt(gem)).filter(gem => !isNaN(gem)) : []
          })) : []
        };

        console.log('✅ Configuración normalizada:', normalizedConfig);
        setConfig(normalizedConfig);
        
      } else {
        // Si la API falla o no hay datos, usar configuración por defecto
        console.log('⚠️ No se pudieron obtener datos de la API, usando configuración por defecto');
        const defaultData = {
          enabled: true,
          level: 1,
          gold: 0,
          silver: 0,
          copper: 100,
          startingLocation: {
            map: 0,
            zone: 12,
            x: -8949.95,
            y: -132.493,
            z: 83.5312,
            o: 0
          },
          items: [],
          equipment: []
        };
        
        setConfig(defaultData);
      }
      
      setDataLoaded(true);
      
    } catch (error) {
      console.error('💥 Error loading starter pack config:', error);
      
      // En caso de error, usar configuración por defecto
      const defaultData = {
        enabled: true,
        level: 1,
        gold: 0,
        silver: 0,
        copper: 100,
        startingLocation: {
          map: 0,
          zone: 12,
          x: -8949.95,
          y: -132.493,
          z: 83.5312,
          o: 0
        },
        items: [],
        equipment: []
      };
      
      setConfig(defaultData);
      setDataLoaded(true);
      
      // Mostrar error al usuario
      showError(error.message || 'Error al cargar la configuración. Se usarán valores por defecto.');
    } finally {
      console.log('🏁 Finalizando carga de configuración');
      setLoading(false);
    }
  };

  loadConfig();
}, [user, authLoading, dataLoaded]);

  // Guardar configuración
const handleSaveConfig = async () => {
  console.log('💾 Iniciando guardado de configuración...');
  console.log('📤 Datos a enviar:', JSON.stringify(config, null, 2));
  
  try {
    setSaving(true);

    // Validación básica local
    if (!config.level || config.level < 1 || config.level > 80) {
      showError('El nivel debe estar entre 1 y 80');
      return;
    }

    // Preparar datos para envío
    const dataToSend = {
      enabled: Boolean(config.enabled),
      level: parseInt(config.level) || 1,
      gold: parseInt(config.gold) || 0,
      silver: parseInt(config.silver) || 0,
      copper: parseInt(config.copper) || 0,
      startingLocation: {
        map: parseInt(config.startingLocation.map) || 0,
        zone: parseInt(config.startingLocation.zone) || 0,
        x: parseFloat(config.startingLocation.x) || 0,
        y: parseFloat(config.startingLocation.y) || 0,
        z: parseFloat(config.startingLocation.z) || 0,
        o: parseFloat(config.startingLocation.o) || 0
      },
      items: config.items.map(item => ({
        id: parseInt(item.id),
        quantity: parseInt(item.quantity),
        category: item.category
      })),
      equipment: config.equipment.map(equip => ({
        id: parseInt(equip.id),
        slot: equip.slot,
        enchant: equip.enchant ? parseInt(equip.enchant) : null,
        gems: Array.isArray(equip.gems) ? equip.gems.map(gem => parseInt(gem)).filter(gem => !isNaN(gem)) : []
      }))
    };

    console.log('📦 Datos preparados para API:', JSON.stringify(dataToSend, null, 2));

    // Intentar con starterPackService primero
    let result;
    if (starterPackService && typeof starterPackService.updateConfig === 'function') {
      console.log('📦 Enviando con starterPackService...');
      result = await starterPackService.updateConfig(dataToSend);
      console.log('📦 Respuesta del servicio:', result);
    } else {
      console.log('🌐 Enviando con API directa...');
      // Fallback a API directa
      const response = await fetch('/api/admin/starterpack/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}` // Asegurar autenticación
        },
        body: JSON.stringify(dataToSend)
      });

      console.log('🌐 Status de respuesta:', response.status);
      result = await response.json();
      console.log('🌐 Respuesta de API directa:', result);

      // Si no hay campo success, asumir éxito si status es 200
      if (!result.hasOwnProperty('success')) {
        result.success = response.ok;
      }
    }

    if (result.success) {
      console.log('✅ Configuración guardada exitosamente');
      showSuccess(result.message || 'Configuración del starter pack guardada correctamente');
    } else {
      console.log('❌ Error al guardar:', result.error || result.message);
      throw new Error(result.error || result.message || 'Error desconocido al guardar');
    }

  } catch (error) {
    console.error('💥 Error completo al guardar:', error);
    console.error('💥 Stack trace:', error.stack);
    
    let errorMessage = 'Error al guardar la configuración';
    if (error.name === 'NetworkError' || error.message.includes('fetch')) {
      errorMessage += ': Error de conexión con el servidor';
    } else if (error.message) {
      errorMessage += ': ' + error.message;
    }
    
    showError(errorMessage);
  } finally {
    setSaving(false);
  }
};

  // Actualizar configuración básica
  const updateBasicConfig = (field, value) => {
    console.log(`🔧 Actualizando configuración básica: ${field} = ${value}`);
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Agregar item
  const handleAddItem = () => {
    if (!newItem.id || newItem.quantity <= 0) {
      showError('Por favor ingresa un ID de item válido y cantidad mayor a 0');
      return;
    }

    const item = {
      id: parseInt(newItem.id),
      quantity: parseInt(newItem.quantity),
      category: newItem.category
    };

    console.log('📦 Agregando item:', item);

    setConfig(prev => ({
      ...prev,
      items: [...prev.items, item]
    }));

    setNewItem({ id: '', quantity: 1, category: 'consumable' });
    setShowItemModal(false);
    showSuccess('Item agregado correctamente');
  };

  // Remover item
  const handleRemoveItem = (index) => {
    console.log(`🗑️ Eliminando item en índice: ${index}`);
    setConfig(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
    showSuccess('Item eliminado');
  };

  // Agregar equipamiento
  const handleAddEquipment = () => {
    if (!newEquipment.id) {
      showError('Por favor ingresa un ID de equipamiento válido');
      return;
    }

    const equipment = {
      id: parseInt(newEquipment.id),
      slot: newEquipment.slot,
      enchant: newEquipment.enchant || null,
      gems: newEquipment.gems || []
    };

    console.log('⚔️ Agregando equipamiento:', equipment);

    setConfig(prev => ({
      ...prev,
      equipment: [...prev.equipment, equipment]
    }));

    setNewEquipment({ id: '', slot: 'head', enchant: '', gems: [] });
    setShowEquipmentModal(false);
    showSuccess('Equipamiento agregado correctamente');
  };

  // Remover equipamiento
  const handleRemoveEquipment = (index) => {
    console.log(`🗑️ Eliminando equipamiento en índice: ${index}`);
    setConfig(prev => ({
      ...prev,
      equipment: prev.equipment.filter((_, i) => i !== index)
    }));
    showSuccess('Equipamiento eliminado');
  };

  // Vista previa de configuración
  const handlePreviewConfig = async () => {
    try {
      if (starterPackService && typeof starterPackService.previewConfig === 'function') {
        const previewData = {
          race: 1,
          class: 1,
          gender: 0
        };
        
        console.log('👀 Generando vista previa con datos:', previewData);
        const result = await starterPackService.previewConfig(previewData);
        console.log('👀 Resultado de vista previa:', result);
        
        if (result.success) {
          showSuccess('Vista previa generada correctamente');
        } else {
          showError(result.error || 'Error al generar vista previa');
        }
      }
    } catch (error) {
      console.error('💥 Error generating preview:', error);
      showError('Error al generar vista previa');
    }
  };

  // Funciones para cerrar modales
  const closeItemModal = () => {
    setShowItemModal(false);
    setNewItem({ id: '', quantity: 1, category: 'consumable' });
  };

  const closeEquipmentModal = () => {
    setShowEquipmentModal(false);
    setNewEquipment({ id: '', slot: 'head', enchant: '', gems: [] });
  };

  // Mostrar estado de carga detallado en consola
  console.log('🔍 Estado actual del componente:', {
    authLoading,
    loading,
    dataLoaded,
    userExists: !!user,
    userRole: user?.role,
    configItems: config.items?.length || 0,
    configEquipment: config.equipment?.length || 0
  });

  // Loading states
  if (authLoading) {
    console.log('🔐 Esperando autenticación...');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Verificando autenticación..." />
      </div>
    );
  }

  if (loading && !dataLoaded) {
    console.log('📦 Cargando configuración...');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando configuración de starter pack..." />
      </div>
    );
  }

  // Auth check
  if (!user || user.role !== 'admin') {
    console.log('🚫 Acceso denegado - Usuario no autorizado');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="wow-card p-8 max-w-md text-center">
          <h2 className="text-xl font-bold text-white mb-4">Acceso Denegado</h2>
          <p className="text-gray-400 mb-6">No tienes permisos para acceder a esta página.</p>
          <button
            onClick={() => window.history.back()}
            className="wow-btn-secondary"
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  console.log('✅ Renderizando componente principal');

  return (
    <ErrorBoundary>
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="wow-card p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">
                  Configuración de Starter Pack
                </h1>
                <p className="text-gray-400">
                  Configura los valores iniciales para nuevos personajes
                </p>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">Estado:</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    config.enabled 
                      ? 'bg-green-900/50 text-green-400 border border-green-500/30'
                      : 'bg-red-900/50 text-red-400 border border-red-500/30'
                  }`}>
                    {config.enabled ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                
                <button
                  onClick={handlePreviewConfig}
                  className="wow-btn-secondary text-sm"
                >
                  Vista Previa
                </button>
                
                <LoadingButton
                  onClick={handleSaveConfig}
                  loading={saving}
                  loadingText="Guardando..."
                  className="wow-btn-primary"
                >
                  Guardar Configuración
                </LoadingButton>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="wow-card mb-6">
            <div className="border-b border-gray-700">
              <nav className="flex space-x-8 px-6">
                {[
                  { id: 'basic', label: 'Configuración Básica', icon: '⚙️' },
                  { id: 'location', label: 'Ubicación Inicial', icon: '🗺️' },
                  { id: 'items', label: 'Items Iniciales', icon: '🎒' },
                  { id: 'class-equipment', label: 'Equipamiento por Clase', icon: '👥' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center gap-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-gray-400 hover:text-gray-300'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <div className="wow-card p-6">
            {activeTab === 'basic' && (
              <BasicConfigTab 
                config={config} 
                updateBasicConfig={updateBasicConfig} 
              />
            )}

            {activeTab === 'location' && (
              <LocationConfigTab 
                config={config} 
                setConfig={setConfig}
                startingLocations={startingLocations}
              />
            )}

            {activeTab === 'items' && (
              <ItemsConfigTab 
                config={config} 
                handleRemoveItem={handleRemoveItem}
                setShowItemModal={setShowItemModal}
              />
            )}

            {activeTab === 'class-equipment' && (
              <ClassEquipmentTab 
                equipmentSlots={equipmentSlots}
              />
            )}
          </div>
        </div>

        {/* Modales */}
        <AddItemModal 
          showModal={showItemModal}
          newItem={newItem}
          setNewItem={setNewItem}
          handleAddItem={handleAddItem}
          onClose={closeItemModal}
        />
      </div>
    </ErrorBoundary>
  );
};

export default AdminStarterPackPage;