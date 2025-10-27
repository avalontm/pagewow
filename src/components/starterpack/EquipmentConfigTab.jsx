import React from 'react';

export const EquipmentConfigTab = ({ 
  config, 
  handleRemoveEquipment, 
  setShowEquipmentModal,
  equipmentSlots 
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Equipamiento Inicial</h2>
        <button
          onClick={() => setShowEquipmentModal(true)}
          className="wow-btn-primary flex items-center gap-2"
        >
          <span>+</span> Agregar Equipamiento
        </button>
      </div>
      
      {config.equipment.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">⚔️</div>
          <h3 className="text-xl font-bold text-white mb-2">
            No hay equipamiento configurado
          </h3>
          <p className="text-gray-400 mb-6">
            Configura el equipamiento inicial para nuevos personajes
          </p>
          <button
            onClick={() => setShowEquipmentModal(true)}
            className="wow-btn-primary"
          >
            Agregar Equipamiento
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {config.equipment.map((equip, index) => (
            <div key={index} className="bg-gray-800/40 p-4 rounded-lg border border-gray-600">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-white font-medium">ID: {equip.id}</div>
                  <div className="text-sm text-blue-400">
                    {equipmentSlots[equip.slot]}
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveEquipment(index)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                  title="Eliminar equipamiento"
                >
                  ✕
                </button>
              </div>
              {equip.enchant && (
                <div className="text-sm text-green-400 mb-1">
                  Encantamiento: {equip.enchant}
                </div>
              )}
              {equip.gems && equip.gems.length > 0 && (
                <div className="text-sm text-purple-400">
                  Gemas: {equip.gems.join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};