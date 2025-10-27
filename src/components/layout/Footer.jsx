// src/components/layout/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import { useConfig, useFeature, useServerInfo } from '../../components/providers/ConfigProvider';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { config } = useConfig();
  const serverInfo = useServerInfo();
  const pvpRankingsEnabled = useFeature('pvpRankings');
  const guildsEnabled = useFeature('guilds');
  const registrationEnabled = useFeature('registration');

  return (
    <footer className="bg-black/50 backdrop-blur-lg border-t border-blue-500/30 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo y descripción */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">
                  {config.server.name.charAt(0)}
                </span>
              </div>
              <span className="text-white font-bold text-xl">{config.server.name}</span>
            </div>
            <p className="text-gray-400 max-w-md">
              {config.server.description}
            </p>
          </div>

          {/* Enlaces rápidos */}
          <div>
            <h3 className="text-white font-semibold mb-4">Enlaces Rápidos</h3>
            <ul className="space-y-2">
              <li>
                <Link to={ROUTES.HOME} className="text-gray-400 hover:text-white transition-colors">
                  Inicio
                </Link>
              </li>
              {pvpRankingsEnabled && (
                <li>
                  <Link to={ROUTES.RANKINGS} className="text-gray-400 hover:text-white transition-colors">
                    Rankings
                  </Link>
                </li>
              )}
              {guildsEnabled && (
                <li>
                  <Link to={ROUTES.GUILDS} className="text-gray-400 hover:text-white transition-colors">
                    Guilds
                  </Link>
                </li>
              )}
              {registrationEnabled && (
                <li>
                  <Link to={ROUTES.REGISTER} className="text-gray-400 hover:text-white transition-colors">
                    Crear Cuenta
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Información del servidor */}
          <div>
            <h3 className="text-white font-semibold mb-4">Servidor</h3>
            <ul className="space-y-2 text-gray-400">
              <li>Versión: {config.server.version}</li>
              <li>Expansión: {config.server.expansion}</li>
              <li>Tipo: {config.server.type}</li>
              <li>Rates: {config.server.rates.xp}</li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-4">
              <p className="text-gray-400 text-sm">
                © {currentYear} {config.server.name}. Todos los derechos reservados.
              </p>
              <p className="text-gray-400 text-sm">
                Sitio desarrollado por{' '}
                <a 
                  href="https://github.com/avalontm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 transition-colors font-medium"
                >
                  AvalonTM
                </a>
              </p>
            </div>
            <p className="text-gray-400 text-sm mt-2 md:mt-0">
              World of Warcraft es una marca registrada de Blizzard Entertainment.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;