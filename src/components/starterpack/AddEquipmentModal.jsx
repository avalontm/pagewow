import React from 'react';
import { FormField } from './FormField';

export const AddEquipmentModal = ({ 
  showModal, 
  newEquipment, 
  setNewEquipment, 
  handleAddEquipment, 
  onClose,
  equipmentSlots 
}) => {
  if (!showModal) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="wow-card p-6 max-w-md w-full">
        <h3 className="text-xl font-bold text-white mb-6">Agregar Equipamiento</h3>
        
        <div className="space-y-4">
          <FormField
            label="ID del Equipamiento"
            type="number"
            value={newEquipment.id}
            onChange={(e) => setNewEquipment(prev => ({ ...prev, id: e.target.value }))}
            placeholder="2589"
            help="ID del equipamiento en la base de datos"
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Slot de Equipamiento
            </label>
            <select
              value={newEquipment.slot}
              onChange={(e) => setNewEquipment(prev => ({ ...prev, slot: e.target.value }))}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {Object.entries(equipmentSlots).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          
          <FormField
            label="ID de Encantamiento (Opcional)"
            type="number"
            value={newEquipment.enchant}
            onChange={(e) => setNewEquipment(prev => ({ ...prev, enchant: e.target.value }))}
            placeholder="2673"
            help="ID del encantamiento a aplicar"
          />
          
          <FormField
            label="IDs de Gemas (Opcional)"
            type="text"
            value={newEquipment.gems.join(', ')}
            onChange={(e) => setNewEquipment(prev => ({ 
              ...prev, 
              gems: e.target.value.split(',').map(g => g.trim()).filter(g => g) 
            }))}
            placeholder="24027, 24028"
            help="IDs de gemas separados por comas"
          />
        </div>
        
        <div className="flex gap-4 mt-6">
          <button
            onClick={handleAddEquipment}
            className="wow-btn-primary flex-1"
          >
            Agregar
          </button>
          <button
            onClick={onClose}
            className="wow-btn-secondary flex-1"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};