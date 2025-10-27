import React from 'react';
import { FormField } from './FormField';

export const BasicConfigTab = ({ config, updateBasicConfig }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-white mb-6">Configuración General</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-white mb-1">
                Estado del Starter Pack
              </label>
              <p className="text-gray-400 text-sm">
                Activa o desactiva el starter pack para nuevos personajes
              </p>
            </div>
            <button
              onClick={() => updateBasicConfig('enabled', !config.enabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                config.enabled ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  config.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <FormField
            label="Nivel Inicial"
            type="number"
            value={config.level}
            onChange={(e) => updateBasicConfig('level', parseInt(e.target.value) || 1)}
            min="1"
            max="80"
            placeholder="1"
            help="Nivel con el que empezarán los nuevos personajes"
          />
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-medium text-white">Dinero Inicial</h3>
          
          <div className="grid grid-cols-3 gap-4">
            <FormField
              label="Oro"
              type="number"
              value={config.gold}
              onChange={(e) => updateBasicConfig('gold', parseInt(e.target.value) || 0)}
              min="0"
              placeholder="0"
              className="text-center"
            />
            
            <FormField
              label="Plata"
              type="number"
              value={config.silver}
              onChange={(e) => updateBasicConfig('silver', parseInt(e.target.value) || 0)}
              min="0"
              max="99"
              placeholder="0"
              className="text-center"
            />
            
            <FormField
              label="Cobre"
              type="number"
              value={config.copper}
              onChange={(e) => updateBasicConfig('copper', parseInt(e.target.value) || 0)}
              min="0"
              max="99"
              placeholder="0"
              className="text-center"
            />
          </div>
          
          <div className="text-sm text-gray-400">
            Total: {config.gold}g {config.silver}s {config.copper}c
          </div>
        </div>
      </div>
    </div>
  );
};