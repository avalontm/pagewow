import React from 'react';
import { FormField } from './FormField';

export const LocationConfigTab = ({ config, setConfig, startingLocations }) => {
  const updateStartingLocation = (locationName) => {
    const location = startingLocations[locationName];
    if (location) {
      console.log(`🗺️ Actualizando ubicación inicial: ${locationName}`, location);
      setConfig(prev => ({
        ...prev,
        startingLocation: { ...location }
      }));
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white mb-6">Ubicación de Inicio</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-medium text-white mb-4">
            Ubicaciones Predefinidas
          </h3>
          
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {Object.entries(startingLocations).map(([name, location]) => (
              <button
                key={name}
                onClick={() => updateStartingLocation(name)}
                className={`w-full p-4 text-left rounded-lg border transition-colors ${
                  JSON.stringify(config.startingLocation) === JSON.stringify(location)
                    ? 'border-blue-500 bg-blue-900/20 text-blue-400'
                    : 'border-gray-600 bg-gray-800/40 text-gray-300 hover:border-gray-500 hover:bg-gray-800/60'
                }`}
              >
                <div className="font-medium">{name}</div>
                <div className="text-sm text-gray-400">
                  Mapa: {location.map} | Zona: {location.zone}
                </div>
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-medium text-white mb-4">
            Configuración Manual
          </h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Mapa"
                type="number"
                value={config.startingLocation.map}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  startingLocation: {
                    ...prev.startingLocation,
                    map: parseInt(e.target.value) || 0
                  }
                }))}
              />
              
              <FormField
                label="Zona"
                type="number"
                value={config.startingLocation.zone}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  startingLocation: {
                    ...prev.startingLocation,
                    zone: parseInt(e.target.value) || 0
                  }
                }))}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Coordenada X"
                type="number"
                step="0.001"
                value={config.startingLocation.x}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  startingLocation: {
                    ...prev.startingLocation,
                    x: parseFloat(e.target.value) || 0
                  }
                }))}
              />
              
              <FormField
                label="Coordenada Y"
                type="number"
                step="0.001"
                value={config.startingLocation.y}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  startingLocation: {
                    ...prev.startingLocation,
                    y: parseFloat(e.target.value) || 0
                  }
                }))}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Coordenada Z"
                type="number"
                step="0.001"
                value={config.startingLocation.z}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  startingLocation: {
                    ...prev.startingLocation,
                    z: parseFloat(e.target.value) || 0
                  }
                }))}
              />
              
              <FormField
                label="Orientación"
                type="number"
                step="0.001"
                value={config.startingLocation.o}
                onChange={(e) => setConfig(prev => ({
                  ...prev,
                  startingLocation: {
                    ...prev.startingLocation,
                    o: parseFloat(e.target.value) || 0
                  }
                }))}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};