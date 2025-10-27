import React from 'react';
import { FormField } from './FormField';

export const AddItemModal = ({ 
  showModal, 
  newItem, 
  setNewItem, 
  handleAddItem, 
  onClose 
}) => {
  if (!showModal) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="wow-card p-6 max-w-md w-full">
        <h3 className="text-xl font-bold text-white mb-6">Agregar Item</h3>
        
        <div className="space-y-4">
          <FormField
            label="ID del Item"
            type="number"
            value={newItem.id}
            onChange={(e) => setNewItem(prev => ({ ...prev, id: e.target.value }))}
            placeholder="25"
            help="ID del item en la base de datos"
          />
          
          <FormField
            label="Cantidad"
            type="number"
            value={newItem.quantity}
            onChange={(e) => setNewItem(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
            min="1"
            placeholder="1"
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Categoría
            </label>
            <select
              value={newItem.category}
              onChange={(e) => setNewItem(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="consumable">Consumible</option>
              <option value="quest">Misión</option>
              <option value="misc">Misceláneo</option>
              <option value="trade">Comercio</option>
            </select>
          </div>
        </div>
        
        <div className="flex gap-4 mt-6">
          <button
            onClick={handleAddItem}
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