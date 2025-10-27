import React from 'react';

export const ItemsConfigTab = ({ 
  config, 
  handleRemoveItem, 
  setShowItemModal 
}) => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Items Iniciales</h2>
        <button
          onClick={() => setShowItemModal(true)}
          className="wow-btn-primary flex items-center gap-2"
        >
          <span>+</span> Agregar Item
        </button>
      </div>
      
      {config.items.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-bold text-white mb-2">
            No hay items configurados
          </h3>
          <p className="text-gray-400 mb-6">
            Agrega items que recibirán los nuevos personajes al crearse
          </p>
          <button
            onClick={() => setShowItemModal(true)}
            className="wow-btn-primary"
          >
            Agregar Primer Item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {config.items.map((item, index) => (
            <div key={index} className="bg-gray-800/40 p-4 rounded-lg border border-gray-600">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="text-white font-medium">ID: {item.id}</div>
                  <div className="text-sm text-gray-400 capitalize">
                    {item.category}
                  </div>
                </div>
                <button
                  onClick={() => handleRemoveItem(index)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                  title="Eliminar item"
                >
                  ✕
                </button>
              </div>
              <div className="text-lg font-bold text-blue-400">
                Cantidad: {item.quantity}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};