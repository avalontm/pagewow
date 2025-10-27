// src/components/common/ToastProvider.jsx
import React, { createContext, useContext } from 'react';
import { useToast } from '../../hooks/useToast';

const ToastContext = createContext();

export const useToastContext = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToastContext must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const toastMethods = useToast();

  return (
    <ToastContext.Provider value={toastMethods}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
};

// Componente que renderiza los toasts
const ToastContainer = () => {
  const { toasts, hideToast } = useToastContext();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <ToastItem 
          key={toast.id} 
          toast={toast} 
          onClose={() => hideToast(toast.id)} 
        />
      ))}
    </div>
  );
};

// Componente individual de toast
const ToastItem = ({ toast, onClose }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, toast.duration || 5000);

    return () => clearTimeout(timer);
  }, [toast.duration, onClose]);

  const getToastStyles = (type) => {
    const baseStyles = `
      p-4 rounded-lg shadow-lg border-l-4 max-w-sm relative overflow-hidden
      transform transition-all duration-300 ease-in-out
      animate-slide-in-right backdrop-blur-sm
    `;
    
    switch (type) {
      case 'success':
        return `${baseStyles} bg-green-800/90 border-green-500 text-green-100`;
      case 'error':
        return `${baseStyles} bg-red-800/90 border-red-500 text-red-100`;
      case 'warning':
        return `${baseStyles} bg-yellow-800/90 border-yellow-500 text-yellow-100`;
      case 'info':
        return `${baseStyles} bg-blue-800/90 border-blue-500 text-blue-100`;
      default:
        return `${baseStyles} bg-gray-800/90 border-gray-500 text-gray-100`;
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
        return 'ℹ';
      default:
        return '';
    }
  };

  return (
    <div className={getToastStyles(toast.type)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-lg font-bold flex-shrink-0">
            {getIcon(toast.type)}
          </span>
          <div className="flex-1">
            <p className="font-medium text-sm leading-5">{toast.message}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-current opacity-70 hover:opacity-100 transition-opacity flex-shrink-0 ml-2"
        >
          ✕
        </button>
      </div>
      
      {/* Barra de progreso */}
      <div 
        className="absolute bottom-0 left-0 h-1 bg-current opacity-30 animate-progress"
        style={{
          animationDuration: `${toast.duration || 5000}ms`
        }}
      />
    </div>
  );
};