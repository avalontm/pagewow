// src/pages/NotFoundPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-transparent bg-gradient-to-br from-blue-400 to-purple-600 bg-clip-text">
            404
          </h1>
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-4">
          Página No Encontrada
        </h2>
        
        <p className="text-gray-400 text-lg mb-8 max-w-md">
          La página que buscas no existe o ha sido movida a otra ubicación.
        </p>
        
        <div className="space-x-4">
          <Link to={ROUTES.HOME} className="wow-btn-primary px-6 py-3">
            Volver al Inicio
          </Link>
          <Link to={ROUTES.RANKINGS} className="wow-btn-secondary px-6 py-3">
            Ver Rankings
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;