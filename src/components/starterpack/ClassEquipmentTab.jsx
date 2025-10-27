// src/components/starterpack/ClassEquipmentTab.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { WOW_RACES, WOW_CLASSES, getClassesForRace, isValidRaceClassCombination } from '../../utils/constants';
import { LoadingButton } from '../common/LoadingButton';
import LoadingSpinner from '../common/LoadingSpinner';
import { useToast } from '../../hooks/useToast';
import { api, API_ENDPOINTS } from '../../config/api';

// Mapeo de slots numéricos a nombres en español
const SLOT_NAMES = {
  0: 'Cabeza',
  1: 'Cuello',
  2: 'Hombros',
  3: 'Camisa',
  4: 'Pecho',
  5: 'Cintura',
  6: 'Piernas',
  7: 'Pies',
  8: 'Muñecas',
  9: 'Guantes',
  10: 'Anillo 1',
  11: 'Anillo 2',
  12: 'Baratija 1',
  13: 'Baratija 2',
  14: 'Espalda',
  15: 'Arma Principal',
  16: 'Arma Secundaria',
  17: 'Reliquia',
  18: 'Tabardo',
  head: 'Cabeza',
  neck: 'Cuello',
  shoulders: 'Hombros',
  shirt: 'Camisa',
  chest: 'Pecho',
  belt: 'Cintura',
  legs: 'Piernas',
  feet: 'Pies',
  wrists: 'Muñecas',
  hands: 'Guantes',
  ring1: 'Anillo 1',
  ring2: 'Anillo 2',
  trinket1: 'Baratija 1',
  trinket2: 'Baratija 2',
  back: 'Espalda',
  mainhand: 'Arma Principal',
  offhand: 'Arma Secundaria',
  ranged: 'Reliquia',
  tabard: 'Tabardo'
};

// Mapeo de strings a números para enviar al backend
const SLOT_STRING_TO_NUMBER = {
  "head": 0,
  "neck": 1,
  "shoulders": 2,
  "shirt": 3,
  "chest": 4,
  "belt": 5,
  "legs": 6,
  "feet": 7,
  "wrists": 8,
  "hands": 9,
  "ring1": 10,
  "ring2": 11,
  "trinket1": 12,
  "trinket2": 13,
  "back": 14,
  "mainhand": 15,
  "offhand": 16,
  "ranged": 17,
  "tabard": 18
};

export const ClassEquipmentTab = ({ equipmentSlots }) => {
  const { showSuccess, showError } = useToast();
  
  const [selectedRace, setSelectedRace] = useState(1);
  const [selectedClass, setSelectedClass] = useState(1);
  const [currentConfig, setCurrentConfig] = useState(null);
  const [currentEquipment, setCurrentEquipment] = useState([]);
  const [configEnabled, setConfigEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);

  // API operations with consistent error handling
  const apiOperation = useCallback(async (operation, onSuccess) => {
    try {
      const result = await operation();
      if (result.success) {
        onSuccess && onSuccess(result);
        return result;
      } else {
        throw new Error(result.error || result.message || 'Operation failed');
      }
    } catch (error) {
      showError(`Error: ${error.message}`);
      throw error;
    }
  }, [showError]);

  // Load configuration by race/class
  const loadConfig = useCallback(async (raceId, classId) => {
    if (!isValidRaceClassCombination(raceId, classId)) return;
    
    setLoading(true);
    try {
      const response = await api.get(API_ENDPOINTS.ADMIN.EQUIPMENTS.BY_RACE_CLASS(raceId, classId));
      console.log('📡 LOAD CONFIG - Response:', JSON.stringify(response, null, 2));
      
      if (response.success && response.data?.success && response.data.data) {
        const config = response.data.data;
        console.log('✅ LOAD CONFIG - Setting config:', JSON.stringify(config, null, 2));
        setCurrentConfig(config);
        setCurrentEquipment(config.equipment || []);
        setConfigEnabled(config.enabled !== false);
      } else {
        // No config found - reset to defaults
        console.log('❌ LOAD CONFIG - No config found, resetting to defaults');
        setCurrentConfig(null);
        setCurrentEquipment([]);
        setConfigEnabled(true);
      }
    } catch (error) {
      if (error.response?.status !== 404 && error.status !== 404) {
        showError('Error al cargar la configuración');
      } else {
        // 404 is expected for new configs
        console.log('❌ LOAD CONFIG - 404 error, resetting to defaults');
        setCurrentConfig(null);
        setCurrentEquipment([]);
        setConfigEnabled(true);
      }
    } finally {
      setLoading(false);
    }
  }, [showError]);

  // Save configuration and reload from server
  const saveConfig = useCallback(async (equipment = currentEquipment, enabled = configEnabled) => {
    setSaving(true);
    try {
      console.log('💾 SAVE CONFIG - Saving equipment:', JSON.stringify(equipment, null, 2));
      
      const response = await apiOperation(
        () => api.post(API_ENDPOINTS.ADMIN.EQUIPMENTS.SAVE, {
          raceId: selectedRace,
          classId: selectedClass,
          equipment,
          enabled
        }),
        (result) => {
          console.log('✅ SAVE CONFIG - Save successful, response:', JSON.stringify(result, null, 2));
          showSuccess('Configuración guardada correctamente');
        }
      );

      // Reload configuration from server to get the latest state
      console.log('🔄 SAVE CONFIG - Reloading config from server...');
      await loadConfig(selectedRace, selectedClass);
      
    } catch (error) {
      console.error('❌ SAVE CONFIG - Error saving:', error);
    } finally {
      setSaving(false);
    }
  }, [currentEquipment, configEnabled, selectedRace, selectedClass, apiOperation, showSuccess, loadConfig]);

  // Delete configuration
  const deleteConfig = useCallback(async () => {
    setSaving(true);
    try {
      await apiOperation(
        () => api.delete(API_ENDPOINTS.ADMIN.EQUIPMENTS.DELETE(selectedRace, selectedClass)),
        () => {
          showSuccess('Configuración eliminada correctamente');
        }
      );

      // Reload configuration from server
      await loadConfig(selectedRace, selectedClass);
      
    } catch (error) {
      console.error('❌ DELETE CONFIG - Error deleting:', error);
    } finally {
      setSaving(false);
    }
  }, [selectedRace, selectedClass, apiOperation, showSuccess, loadConfig]);

  // Duplicate configuration
  const duplicateConfig = useCallback(async (sourceRaceId, sourceClassId) => {
    setSaving(true);
    try {
      await apiOperation(
        () => api.post(API_ENDPOINTS.ADMIN.EQUIPMENTS.DUPLICATE, {
          sourceRaceId,
          sourceClassId,
          targetRaceId: selectedRace,
          targetClassId: selectedClass
        }),
        () => {
          showSuccess('Configuración duplicada correctamente');
        }
      );

      // Reload configuration from server
      await loadConfig(selectedRace, selectedClass);
      
    } catch (error) {
      console.error('❌ DUPLICATE CONFIG - Error duplicating:', error);
    } finally {
      setSaving(false);
    }
  }, [selectedRace, selectedClass, apiOperation, loadConfig, showSuccess]);

  // Load config when race/class changes
  useEffect(() => {
    if (isValidRaceClassCombination(selectedRace, selectedClass)) {
      loadConfig(selectedRace, selectedClass);
    }
  }, [selectedRace, selectedClass, loadConfig]);

  // Race change handler
  const handleRaceChange = (raceId) => {
    const newRaceId = parseInt(raceId);
    setSelectedRace(newRaceId);
    
    const validClasses = getClassesForRace(newRaceId);
    if (!validClasses.find(c => c.id === selectedClass)) {
      setSelectedClass(validClasses[0]?.id || 1);
    }
  };

  // Equipment operations
  const handleAddEquipment = useCallback(async (newEquip) => {
    if (!newEquip.id || parseInt(newEquip.id) <= 0) {
      showError('ID de equipamiento inválido');
      return;
    }

    const normalizedEquip = {
      id: parseInt(newEquip.id),
      slot: typeof newEquip.slot === 'string' ? SLOT_STRING_TO_NUMBER[newEquip.slot] || parseInt(newEquip.slot) : parseInt(newEquip.slot), // <- SOLUCION
      enchant: newEquip.enchant ? parseInt(newEquip.enchant) : null,
      gems: Array.isArray(newEquip.gems) 
        ? newEquip.gems.filter(gem => gem && !isNaN(gem)).map(gem => parseInt(gem))
        : []
    };

    console.log('➕ ADD EQUIPMENT - Adding equipment:', JSON.stringify(normalizedEquip, null, 2));

    // Check for duplicates
    const existingIndex = currentEquipment.findIndex(eq => 
      eq.id === normalizedEquip.id && eq.slot === normalizedEquip.slot
    );

    let updatedEquipment;
    if (existingIndex >= 0) {
      console.log('🔄 ADD EQUIPMENT - Updating existing equipment at index:', existingIndex);
      updatedEquipment = currentEquipment.map((eq, idx) => 
        idx === existingIndex ? normalizedEquip : eq
      );
    } else {
      console.log('➕ ADD EQUIPMENT - Adding new equipment to list');
      updatedEquipment = [...currentEquipment, normalizedEquip];
    }

    console.log('💾 ADD EQUIPMENT - Saving updated equipment list:', JSON.stringify(updatedEquipment, null, 2));
    await saveConfig(updatedEquipment);
  }, [currentEquipment, saveConfig, showError]);

  const handleRemoveEquipment = useCallback(async (index) => {
    if (index < 0 || index >= currentEquipment.length) return;
    
    const equipmentToRemove = currentEquipment[index];
    console.log('🗑️ REMOVE EQUIPMENT - Removing at index:', index);
    console.log('🗑️ REMOVE EQUIPMENT - Equipment to remove:', JSON.stringify(equipmentToRemove, null, 2));
    console.log('🗑️ REMOVE EQUIPMENT - Current equipment before removal:', JSON.stringify(currentEquipment, null, 2));
    
    const updatedEquipment = currentEquipment.filter((_, i) => i !== index);
    console.log('🗑️ REMOVE EQUIPMENT - Updated equipment list:', JSON.stringify(updatedEquipment, null, 2));
    
    await saveConfig(updatedEquipment);
  }, [currentEquipment, saveConfig]);

  // Función para obtener el nombre del slot
  const getSlotName = useCallback((slot) => {
    // Primero buscar en SLOT_NAMES
    if (SLOT_NAMES[slot]) {
      return SLOT_NAMES[slot];
    }
    // Si no está, buscar en equipmentSlots (prop)
    if (equipmentSlots && equipmentSlots[slot]) {
      return equipmentSlots[slot];
    }
    // Fallback al valor original
    return slot;
  }, [equipmentSlots]);

  // UI state
  const availableClasses = getClassesForRace(selectedRace);
  const isValidCombination = isValidRaceClassCombination(selectedRace, selectedClass);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <LoadingSpinner text="Cargando configuración..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800/40 p-4 rounded-lg border border-gray-600">
        <h2 className="text-xl font-bold text-white mb-2">
          Equipamientos por Clase y Raza
        </h2>
        <p className="text-gray-400">
          Configura equipamiento específico para diferentes combinaciones de raza y clase.
        </p>
      </div>

      {/* Race/Class selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-300">Raza</label>
          <select
            value={selectedRace}
            onChange={(e) => handleRaceChange(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {Object.entries(WOW_RACES).map(([raceId, raceData]) => (
              <option key={raceId} value={raceId}>
                {raceData.icon} {raceData.name} ({raceData.faction})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-300">Clase</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(parseInt(e.target.value))}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {availableClasses.map((classData) => (
              <option key={classData.id} value={classData.id}>
                {classData.icon} {classData.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Configuration controls */}
      <div className="flex items-center justify-between p-4 bg-gray-800/40 rounded-lg border border-gray-600">
        <div className="flex items-center gap-4">
          <div className="text-lg">
            {WOW_RACES[selectedRace]?.icon} {WOW_RACES[selectedRace]?.name} - 
            {WOW_CLASSES[selectedClass]?.icon} {WOW_CLASSES[selectedClass]?.name}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="config-enabled"
              checked={configEnabled}
              onChange={(e) => setConfigEnabled(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <label htmlFor="config-enabled" className="text-sm text-gray-300">
              Configuración activa
            </label>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDuplicateModal(true)}
            className="wow-btn-secondary text-sm"
            disabled={saving}
          >
            Duplicar
          </button>
          <button
            onClick={() => {
              if (window.confirm('¿Eliminar esta configuración?')) {
                deleteConfig();
              }
            }}
            className="px-3 py-1 bg-red-900/50 text-red-400 rounded hover:bg-red-900/70 transition-colors text-sm"
            disabled={saving || !currentConfig}
          >
            Eliminar
          </button>
          <LoadingButton
            onClick={() => saveConfig()}
            loading={saving}
            loadingText="Guardando..."
            className="wow-btn-primary text-sm"
            disabled={!isValidCombination}
          >
            Guardar
          </LoadingButton>
        </div>
      </div>

      {/* Config status */}
      {currentConfig && (
        <div className="bg-blue-900/20 border border-blue-500/30 p-3 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-blue-400">
              Configuración ID: {currentConfig.id} | Equipamientos: {currentEquipment.length}
            </span>
            <span className="text-gray-400">
              Actualizada: {new Date(currentConfig.updated_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      )}

      {/* Equipment list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">
            Equipamiento ({currentEquipment.length} items)
          </h3>
          <button
            onClick={() => setShowAddModal(true)}
            className="wow-btn-primary flex items-center gap-2"
            disabled={!isValidCombination || saving}
          >
            <span>+</span> Agregar
          </button>
        </div>

        {currentEquipment.length === 0 ? (
          <div className="text-center py-16 border-2 border-dashed border-gray-600 rounded-lg">
            <div className="text-4xl mb-4">⚔️</div>
            <h4 className="text-lg font-medium text-white mb-2">
              No hay equipamiento configurado
            </h4>
            <p className="text-gray-400 mb-4">
              Esta combinación no tiene equipamiento específico.
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="wow-btn-primary"
              disabled={!isValidCombination || saving}
            >
              Agregar Equipamiento
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentEquipment.map((equip, index) => (
              <EquipmentCard
                key={`${equip.id}-${equip.slot}-${index}`}
                equipment={equip}
                onRemove={() => handleRemoveEquipment(index)}
                disabled={saving}
                getSlotName={getSlotName}
              />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddModal && (
        <AddEquipmentModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddEquipment}
          equipmentSlots={equipmentSlots}
          disabled={saving}
          getSlotName={getSlotName}
        />
      )}

      {showDuplicateModal && (
        <DuplicateConfigModal
          isOpen={showDuplicateModal}
          onClose={() => setShowDuplicateModal(false)}
          onDuplicate={duplicateConfig}
          targetRace={selectedRace}
          targetClass={selectedClass}
          disabled={saving}
        />
      )}
    </div>
  );
};

// Equipment card component
const EquipmentCard = ({ equipment, onRemove, disabled, getSlotName }) => {
  return (
    <div className="bg-gray-800/40 p-4 rounded-lg border border-gray-600">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="text-white font-medium">ID: {equipment.id}</div>
          <div className="text-sm text-blue-400">
            {getSlotName(equipment.slot)}
          </div>
        </div>
        <button
          onClick={onRemove}
          className="text-red-400 hover:text-red-300 transition-colors"
          disabled={disabled}
        >
          ✕
        </button>
      </div>
      {equipment.enchant && (
        <div className="text-sm text-green-400 mb-1">
          Encantamiento: {equipment.enchant}
        </div>
      )}
      {equipment.gems && equipment.gems.length > 0 && (
        <div className="text-sm text-purple-400">
          Gemas: {equipment.gems.join(', ')}
        </div>
      )}
    </div>
  );
};

// Add equipment modal
const AddEquipmentModal = ({ isOpen, onClose, onAdd, equipmentSlots, disabled, getSlotName }) => {
  const [newEquip, setNewEquip] = useState({
    id: '',
    slot: 0,
    enchant: '',
    gems: []
  });

  const handleAdd = () => {
    if (!newEquip.id || parseInt(newEquip.id) <= 0) {
      alert('ID de equipamiento inválido');
      return;
    }

    onAdd({
      id: parseInt(newEquip.id),
      slot: newEquip.slot,
      enchant: newEquip.enchant ? parseInt(newEquip.enchant) : null,
      gems: Array.isArray(newEquip.gems)
        ? newEquip.gems.filter(gem => gem && !isNaN(gem)).map(gem => parseInt(gem))
        : []
    });

    setNewEquip({ id: '', slot: 'head', enchant: '', gems: [] });
    onClose();
  };

  const handleGemsChange = (value) => {
    const gems = value
      .split(',')
      .map(g => g.trim())
      .filter(g => g && !isNaN(g));
    setNewEquip(prev => ({ ...prev, gems }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="wow-card p-6 max-w-md w-full">
        <h3 className="text-xl font-bold text-white mb-6">Agregar Equipamiento</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              ID del Equipamiento *
            </label>
            <input
              type="number"
              value={newEquip.id}
              onChange={(e) => setNewEquip(prev => ({ ...prev, id: e.target.value }))}
              placeholder="2589"
              disabled={disabled}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Slot
            </label>
            <select
              value={newEquip.slot}
              onChange={(e) => setNewEquip(prev => ({ ...prev, slot: parseInt(e.target.value) }))} // <- parseInt
              disabled={disabled}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            >
              {Object.entries(SLOT_NAMES)
                .filter(([key]) => !isNaN(key))
                .map(([value, label]) => (
                  <option key={value} value={parseInt(value)}>
                    {value}: {label}
                  </option>
                ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Encantamiento (ID)
            </label>
            <input
              type="number"
              value={newEquip.enchant}
              onChange={(e) => setNewEquip(prev => ({ ...prev, enchant: e.target.value }))}
              placeholder="2673"
              disabled={disabled}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Gemas (IDs separados por comas)
            </label>
            <input
              type="text"
              value={Array.isArray(newEquip.gems) ? newEquip.gems.join(', ') : ''}
              onChange={(e) => handleGemsChange(e.target.value)}
              placeholder="24027, 24028"
              disabled={disabled}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            />
          </div>
        </div>
        
        <div className="flex gap-4 mt-6">
          <button 
            onClick={handleAdd} 
            className="wow-btn-primary flex-1" 
            disabled={disabled || !newEquip.id}
          >
            Agregar
          </button>
          <button 
            onClick={onClose} 
            className="wow-btn-secondary flex-1"
            disabled={disabled}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

// Duplicate config modal
const DuplicateConfigModal = ({ isOpen, onClose, onDuplicate, targetRace, targetClass, disabled }) => {
  const [sourceRace, setSourceRace] = useState(1);
  const [sourceClass, setSourceClass] = useState(1);

  const handleDuplicate = () => {
    if (sourceRace === targetRace && sourceClass === targetClass) {
      alert('No puedes duplicar sobre la misma configuración');
      return;
    }

    onDuplicate(sourceRace, sourceClass);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="wow-card p-6 max-w-md w-full">
        <h3 className="text-xl font-bold text-white mb-6">Duplicar Configuración</h3>
        
        <p className="text-gray-400 mb-4">
          Copiar configuración a{' '}
          <span className="text-blue-400">
            {WOW_RACES[targetRace]?.name} {WOW_CLASSES[targetClass]?.name}
          </span>
        </p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Raza Fuente
            </label>
            <select
              value={sourceRace}
              onChange={(e) => setSourceRace(parseInt(e.target.value))}
              disabled={disabled}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            >
              {Object.entries(WOW_RACES).map(([raceId, raceData]) => (
                <option key={raceId} value={raceId}>
                  {raceData.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Clase Fuente
            </label>
            <select
              value={sourceClass}
              onChange={(e) => setSourceClass(parseInt(e.target.value))}
              disabled={disabled}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            >
              {Object.entries(WOW_CLASSES).map(([classId, classData]) => (
                <option key={classId} value={classId}>
                  {classData.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex gap-4 mt-6">
          <button 
            onClick={handleDuplicate} 
            className="wow-btn-primary flex-1"
            disabled={disabled}
          >
            Duplicar
          </button>
          <button 
            onClick={onClose} 
            className="wow-btn-secondary flex-1"
            disabled={disabled}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};