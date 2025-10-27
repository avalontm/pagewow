// src/pages/CreateCharacterPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { useFormValidation } from '../hooks/useFormValidation';
import { useToastContext as useToast } from '../components/common/ToastProvider';
import { validators } from '../utils/validators';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FormField } from '../components/common/FormField';
import { LoadingButton } from '../components/common/LoadingButton';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { characterService } from '../services/characterService';

// Importar constantes
import { 
  WOW_CLASSES, 
  WOW_RACES, 
  FACTIONS, 
  ROUTES, 
  VALIDATION, 
  MESSAGES 
} from '../utils/constants';

// Estados de creación
const CREATION_STEPS = {
  FACTION: 'faction',
  RACE: 'race',
  CLASS: 'class',
  DETAILS: 'details',
  SUCCESS: 'success' // NUEVO: Estado de éxito
};

// Combinaciones válidas de raza-clase (basado en WoW clásico)
const RACE_CLASS_COMBINATIONS = {
  1: [1, 2, 3, 4, 5, 8, 9], // Human
  2: [1, 3, 4, 7, 8, 9], // Orc
  3: [1, 2, 3, 4, 5], // Dwarf
  4: [1, 3, 4, 5, 11], // Night Elf
  5: [1, 4, 5, 8, 9], // Undead
  6: [1, 3, 7, 11], // Tauren
  7: [1, 4, 8, 9], // Gnome
  8: [1, 3, 4, 5, 7, 8], // Troll
  10: [2, 3, 4, 5, 8, 9], // Blood Elf
  11: [1, 2, 3, 5, 7, 8] // Draenei
};

const CreateCharacterPage = () => {
  const { user, loading: authLoading, refreshProfile, getUserCharacters } = useAuth();
  const { showSuccess, showError } = useToast();
  const { loading: createLoading, execute } = useApi();
  const navigate = useNavigate();

  // Estados de flujo
  const [currentStep, setCurrentStep] = useState(CREATION_STEPS.FACTION);
  const [selectedFaction, setSelectedFaction] = useState(null);
  const [selectedRace, setSelectedRace] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedGender, setSelectedGender] = useState('');
  
  // Estados para manejo de éxito y prevención de duplicados
  const [isCharacterCreated, setIsCharacterCreated] = useState(false);
  const [createdCharacterName, setCreatedCharacterName] = useState('');
  const [redirectCountdown, setRedirectCountdown] = useState(0);

  // Validación del nombre
  const formValidation = useFormValidation(
    { name: '' },
    {
      name: [
        validators.required('El nombre del personaje es requerido'),
        validators.minLength(VALIDATION.CHARACTER_NAME.MIN_LENGTH, 
          `El nombre debe tener al menos ${VALIDATION.CHARACTER_NAME.MIN_LENGTH} caracteres`),
        validators.maxLength(VALIDATION.CHARACTER_NAME.MAX_LENGTH, 
          `El nombre no puede tener más de ${VALIDATION.CHARACTER_NAME.MAX_LENGTH} caracteres`),
        validators.pattern(VALIDATION.CHARACTER_NAME.PATTERN, 
          'El nombre solo puede contener letras')
      ]
    }
  );

  // Effect para manejar countdown de redirección
  useEffect(() => {
    let interval = null;
    if (redirectCountdown > 0) {
      interval = setInterval(() => {
        setRedirectCountdown(prev => prev - 1);
      }, 1000);
    } else if (redirectCountdown === 0 && isCharacterCreated) {
      // Redirigir cuando el countdown llegue a 0
      navigate(ROUTES.ACCOUNT, { 
        state: { 
          fromCreateCharacter: true,
          newCharacterName: createdCharacterName
        }
      });
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [redirectCountdown, isCharacterCreated, navigate, createdCharacterName]);

  // Funciones de manejo de selección
  const handleFactionSelect = (factionKey) => {
    if (isCharacterCreated) return; // Bloquear si ya se creó el personaje
    
    setSelectedFaction(factionKey);
    setSelectedRace(null);
    setSelectedClass(null);
    setCurrentStep(CREATION_STEPS.RACE);
  };

  const handleRaceSelect = (raceId) => {
    if (isCharacterCreated) return; // Bloquear si ya se creó el personaje
    
    setSelectedRace(raceId);
    setSelectedClass(null);
    setCurrentStep(CREATION_STEPS.CLASS);
  };

  const handleClassSelect = (classId) => {
    if (isCharacterCreated) return; // Bloquear si ya se creó el personaje
    
    setSelectedClass(classId);
    setCurrentStep(CREATION_STEPS.DETAILS);
  };

  const handleBackStep = () => {
    if (isCharacterCreated) return; // Bloquear si ya se creó el personaje
    
    switch (currentStep) {
      case CREATION_STEPS.RACE:
        setCurrentStep(CREATION_STEPS.FACTION);
        setSelectedFaction(null);
        break;
      case CREATION_STEPS.CLASS:
        setCurrentStep(CREATION_STEPS.RACE);
        setSelectedRace(null);
        break;
      case CREATION_STEPS.DETAILS:
        setCurrentStep(CREATION_STEPS.CLASS);
        setSelectedClass(null);
        break;
    }
  };

  // Función para manejar la creación del personaje
  const handleSubmit = async (e) => {
  e.preventDefault();

  // Prevenir múltiples creaciones
  if (isCharacterCreated || createLoading) {
    console.log('⚠️ Creación bloqueada - personaje ya creado o en proceso');
    return;
  }

  console.log('🆕 Iniciando creación de personaje...');

  // Validación del formulario
  if (!formValidation.validate()) {
    showError('Por favor corrige los errores en el formulario');
    return;
  }

  // Validar que el género esté seleccionado
  if (!selectedGender) {
    showError('Por favor selecciona el género del personaje');
    return;
  }

  const characterData = {
    name: formValidation.values.name.trim(),
    race: selectedRace,
    class: selectedClass,
    gender: selectedGender === 'male' ? 0 : 1,
  };

  console.log('📋 Datos del personaje:', characterData);

  await execute(
    () => characterService.createCharacter(characterData),
    {
      // Creación exitosa
      onSuccess: async (createdCharacter) => {
        console.log('✅ Personaje creado exitosamente:', createdCharacter);
        
        // Marcar como creado inmediatamente
        setIsCharacterCreated(true);
        setCreatedCharacterName(formValidation.values.name.trim());
        
        // Mostrar mensaje de éxito
        showSuccess(
          `¡${formValidation.values.name} ha sido creado exitosamente!`
        );

        // Actualizar perfil en background (no bloquear UI)
        try {
          console.log('🔄 Actualizando perfil después de crear personaje...');
          await refreshProfile(true);
          await getUserCharacters(true);
          console.log('✅ Perfil actualizado exitosamente');
        } catch (updateError) {
          console.warn('⚠️ Error al actualizar perfil:', updateError);
          // No mostrar error al usuario, es proceso en background
        }

        // Cambiar a pantalla de éxito con delay mínimo para mejor UX
        setTimeout(() => {
          setCurrentStep(CREATION_STEPS.SUCCESS);
          setRedirectCountdown(8); // 8 segundos para leer la información
        }, 500);
      },

      // Manejo de error
      onError: (error) => {
        console.error('❌ Error al crear personaje:', error);
        showError(`Error al crear personaje: ${error.message}`);
        // Mantener el estado actual para permitir reintento
      },
    }
  );
};

  // Función para redirección manual inmediata
  const handleImmediateRedirect = () => {
    setRedirectCountdown(0); // Esto activará la redirección inmediata
  };

  // Loading state inicial
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando creador de personajes..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="wow-card p-8 max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">
              Acceso Requerido
            </h2>
            <p className="text-gray-400 mb-6">
              Debes estar conectado para crear un personaje.
            </p>
            <LoadingButton
              onClick={() => navigate(ROUTES.LOGIN)}
              className="wow-btn-primary"
            >
              Iniciar Sesión
            </LoadingButton>
          </div>
        </div>
      </div>
    );
  }

  // Renderizado según el paso actual
  const renderStep = () => {
    switch (currentStep) {
      case CREATION_STEPS.FACTION:
        return <FactionSelection onSelect={handleFactionSelect} disabled={isCharacterCreated} />;
      
      case CREATION_STEPS.RACE:
        return (
          <RaceSelection
            faction={selectedFaction}
            onSelect={handleRaceSelect}
            onBack={handleBackStep}
            disabled={isCharacterCreated}
          />
        );
      
      case CREATION_STEPS.CLASS:
        return (
          <ClassSelection
            raceId={selectedRace}
            onSelect={handleClassSelect}
            onBack={handleBackStep}
            disabled={isCharacterCreated}
          />
        );
      
      case CREATION_STEPS.DETAILS:
        return (
          <CharacterDetails
            raceId={selectedRace}
            classId={selectedClass}
            gender={selectedGender}
            onGenderSelect={setSelectedGender}
            formValidation={formValidation}
            onSubmit={handleSubmit}
            onBack={handleBackStep}
            loading={createLoading}
            disabled={isCharacterCreated}
          />
        );
      
      case CREATION_STEPS.SUCCESS:
        return (
          <SuccessScreen
            characterName={createdCharacterName}
            raceId={selectedRace}
            classId={selectedClass}
            gender={selectedGender}
            countdown={redirectCountdown}
            onImmediateRedirect={handleImmediateRedirect}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen py-8 px-4 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-6xl mx-auto">
          {/* Header con breadcrumb - MODIFICADO para mostrar estado de éxito */}
          <div className="wow-card p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-white">
                {isCharacterCreated ? '✅ Personaje Creado' : 'Crear Personaje'}
              </h1>
              <button
                onClick={() => navigate(ROUTES.ACCOUNT)}
                className="wow-btn-secondary"
                disabled={createLoading}
              >
                ✕ {isCharacterCreated ? 'Ir a Mi Cuenta' : 'Cerrar'}
              </button>
            </div>
            
            {/* Breadcrumb visual - MODIFICADO */}
            {!isCharacterCreated ? (
              <div className="flex items-center gap-4 text-sm">
                <StepIndicator 
                  step="Facción" 
                  active={currentStep === CREATION_STEPS.FACTION}
                  completed={selectedFaction !== null}
                />
                <div className="text-gray-600">→</div>
                <StepIndicator 
                  step="Raza" 
                  active={currentStep === CREATION_STEPS.RACE}
                  completed={selectedRace !== null}
                />
                <div className="text-gray-600">→</div>
                <StepIndicator 
                  step="Clase" 
                  active={currentStep === CREATION_STEPS.CLASS}
                  completed={selectedClass !== null}
                />
                <div className="text-gray-600">→</div>
                <StepIndicator 
                  step="Detalles" 
                  active={currentStep === CREATION_STEPS.DETAILS}
                  completed={false}
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm">
                <div className="px-3 py-1 rounded-full bg-green-600 text-white font-medium">
                  ✅ Completado
                </div>
                {redirectCountdown > 0 && (
                  <div className="text-gray-400">
                    • Redirigiendo en {redirectCountdown} segundo{redirectCountdown !== 1 ? 's' : ''}...
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Contenido del paso actual */}
          {renderStep()}
        </div>
      </div>
    </ErrorBoundary>
  );
};

// NUEVO: Componente de pantalla de éxito
// Función handleSubmit mejorada
const handleSubmit = async (e) => {
  e.preventDefault();

  // Prevenir múltiples creaciones
  if (isCharacterCreated || createLoading) {
    console.log('⚠️ Creación bloqueada - personaje ya creado o en proceso');
    return;
  }

  console.log('🆕 Iniciando creación de personaje...');

  // Validación del formulario
  if (!formValidation.validate()) {
    showError('Por favor corrige los errores en el formulario');
    return;
  }

  // Validar que el género esté seleccionado
  if (!selectedGender) {
    showError('Por favor selecciona el género del personaje');
    return;
  }

  const characterData = {
    name: formValidation.values.name.trim(),
    race: selectedRace,
    class: selectedClass,
    gender: selectedGender === 'male' ? 0 : 1,
  };

  console.log('📋 Datos del personaje:', characterData);

  await execute(
    () => characterService.createCharacter(characterData),
    {
      // Creación exitosa
      onSuccess: async (createdCharacter) => {
        console.log('✅ Personaje creado exitosamente:', createdCharacter);
        
        // Marcar como creado inmediatamente
        setIsCharacterCreated(true);
        setCreatedCharacterName(formValidation.values.name.trim());
        
        // Mostrar mensaje de éxito
        showSuccess(
          `¡${formValidation.values.name} ha sido creado exitosamente!`
        );

        // Actualizar perfil en background (no bloquear UI)
        try {
          console.log('🔄 Actualizando perfil después de crear personaje...');
          await refreshProfile(true);
          await getUserCharacters(true);
          console.log('✅ Perfil actualizado exitosamente');
        } catch (updateError) {
          console.warn('⚠️ Error al actualizar perfil:', updateError);
          // No mostrar error al usuario, es proceso en background
        }

        // Cambiar a pantalla de éxito con delay mínimo para mejor UX
        setTimeout(() => {
          setCurrentStep(CREATION_STEPS.SUCCESS);
          setRedirectCountdown(8); // 8 segundos para leer la información
        }, 500);
      },

      // Manejo de error
      onError: (error) => {
        console.error('❌ Error al crear personaje:', error);
        showError(`Error al crear personaje: ${error.message}`);
        // Mantener el estado actual para permitir reintento
      },
    }
  );
};

// Componente SuccessScreen mejorado
const SuccessScreen = ({ 
  characterName, 
  raceId, 
  classId, 
  gender, 
  countdown, 
  onImmediateRedirect 
}) => {
  const race = WOW_RACES[raceId];
  const characterClass = WOW_CLASSES[classId];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="wow-card p-8">
        {/* Header con animación de éxito */}
        <div className="text-center mb-8">
          <div className="relative mb-6">
            {/* Animación de círculo pulsante */}
            <div className="w-32 h-32 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center relative">
              <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-20"></div>
              <div className="absolute inset-2 bg-green-500 rounded-full animate-pulse opacity-40"></div>
              <span className="text-6xl relative z-10">✅</span>
            </div>
          </div>
          
          <h1 className="text-5xl font-bold text-green-400 mb-4 animate-fade-in">
            ¡Personaje Creado!
          </h1>
          <p className="text-2xl text-gray-300 mb-2">
            <span className="text-white font-bold">{characterName}</span> está listo para la aventura
          </p>
          <p className="text-gray-400">
            Tu personaje ha sido guardado exitosamente en la base de datos
          </p>
        </div>

        {/* Información del personaje en tarjetas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="wow-card p-4 bg-gradient-to-br from-blue-900/30 to-blue-800/20 border border-blue-500/30">
            <div className="text-center">
              <div className="text-3xl mb-2">{gender === 'male' ? '⚔️' : '🏹'}</div>
              <div className="text-white font-bold">{characterName}</div>
              <div className="text-blue-400 text-sm">
                {gender === 'male' ? 'Masculino' : 'Femenino'}
              </div>
            </div>
          </div>

          <div className="wow-card p-4 bg-gradient-to-br from-purple-900/30 to-purple-800/20 border border-purple-500/30">
            <div className="text-center">
              <div className="text-3xl mb-2">{race.icon}</div>
              <div className="text-white font-bold">{race.name}</div>
              <div className="text-purple-400 text-sm">Raza</div>
            </div>
          </div>

          <div className="wow-card p-4 bg-gradient-to-br from-orange-900/30 to-orange-800/20 border border-orange-500/30">
            <div className="text-center">
              <div className="text-3xl mb-2">{characterClass.icon}</div>
              <div className="text-white font-bold">{characterClass.name}</div>
              <div className="text-orange-400 text-sm">Clase</div>
            </div>
          </div>

          <div className="wow-card p-4 bg-gradient-to-br from-green-900/30 to-green-800/20 border border-green-500/30">
            <div className="text-center">
              <div className="text-3xl mb-2">⭐</div>
              <div className="text-white font-bold">Nivel 1</div>
              <div className="text-green-400 text-sm">Listo</div>
            </div>
          </div>
        </div>

        {/* Información adicional */}
        <div className="bg-gradient-to-r from-blue-900/20 to-purple-900/20 rounded-lg p-6 mb-8 border border-blue-500/20">
          <h3 className="text-xl font-bold text-white mb-4 text-center">
            🎮 ¿Qué sigue ahora?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl mb-2">🎒</div>
              <h4 className="font-bold text-white mb-2">Equipamiento Inicial</h4>
              <p className="text-gray-400 text-sm">
                Tu personaje ya tiene el equipamiento básico según tu raza y clase
              </p>
            </div>
            <div>
              <div className="text-3xl mb-2">🗺️</div>
              <h4 className="font-bold text-white mb-2">Zona de Inicio</h4>
              <p className="text-gray-400 text-sm">
                Comenzarás en la zona inicial correspondiente a tu raza elegida
              </p>
            </div>
            <div>
              <div className="text-3xl mb-2">⚔️</div>
              <h4 className="font-bold text-white mb-2">¡A Jugar!</h4>
              <p className="text-gray-400 text-sm">
                Conéctate al servidor y comienza tu aventura en Azeroth
              </p>
            </div>
          </div>
        </div>

        {/* Contador y botones */}
        <div className="text-center space-y-6">
          {countdown > 0 ? (
            <>
              <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-600/50">
                <p className="text-gray-300 mb-2">
                  Serás redirigido automáticamente a tu cuenta en
                </p>
                <div className="text-3xl font-bold text-blue-400 mb-3">
                  {countdown}
                </div>
                <div className="text-gray-400 text-sm">
                  segundo{countdown !== 1 ? 's' : ''}
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={onImmediateRedirect}
                  className="wow-btn-primary px-8 py-3 text-lg font-bold"
                >
                  🏠 Ir a Mi Cuenta Ahora
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="wow-btn-secondary px-8 py-3"
                >
                  ➕ Crear Otro Personaje
                </button>
              </div>
            </>
          ) : (
            <div className="bg-blue-900/30 rounded-lg p-6 border border-blue-500/50">
              <div className="flex items-center justify-center gap-3 mb-4">
                <div className="w-8 h-8 border-3 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-blue-400 text-lg font-medium">Redirigiendo a tu cuenta...</span>
              </div>
              <p className="text-gray-400 text-sm">
                Si no eres redirigido automáticamente, haz clic en el botón de arriba
              </p>
            </div>
          )}
        </div>

        {/* Footer con información del servidor */}
        <div className="mt-8 pt-6 border-t border-gray-700 text-center">
          <div className="flex items-center justify-center gap-2 text-green-400 mb-2">
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Servidor Online</span>
          </div>
          <p className="text-gray-500 text-xs">
            Tu personaje está guardado y listo para conectar
          </p>
        </div>
      </div>
    </div>
  );
};

// Componente indicador de paso
const StepIndicator = ({ step, active, completed }) => (
  <div className={`px-3 py-1 rounded-full text-xs font-medium ${
    completed ? 'bg-green-600 text-white' :
    active ? 'bg-blue-600 text-white' :
    'bg-gray-700 text-gray-400'
  }`}>
    {step}
  </div>
);

//  Componente de selección de facción con soporte para disabled
const FactionSelection = ({ onSelect, disabled }) => (
  <div className="wow-card p-8">
    <div className="text-center mb-8">
      <h2 className="text-4xl font-bold text-white mb-4">Elige tu Bando</h2>
      <p className="text-gray-400 text-lg">¿Por qué bando lucharás en Azeroth?</p>
      {disabled && (
        <div className="mt-4 p-3 bg-green-900/30 border border-green-500/50 rounded-lg">
          <p className="text-green-400">✅ Personaje creado exitosamente</p>
        </div>
      )}
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
      {/* Alianza */}
      <div
        onClick={() => !disabled && onSelect('ALLIANCE')}
        className={`group ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
      >
        <div className={`wow-card p-8 h-full border-2 border-blue-600 bg-gradient-to-br from-blue-900/20 to-blue-800/10 transition-all duration-300 ${
          !disabled ? 'hover:border-blue-400 hover:from-blue-800/30 hover:to-blue-700/20' : ''
        }`}>
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-4xl">{FACTIONS.ALLIANCE.icon}</span>
            </div>
            <h3 className="text-3xl font-bold text-blue-400 mb-4">
              {FACTIONS.ALLIANCE.name}
            </h3>
            <p className="text-gray-300 mb-6">
              Unidos por el honor y la justicia. Defensores de la paz y protectores de los inocentes.
            </p>
            <div className="text-sm text-gray-400">
              Razas: {FACTIONS.ALLIANCE.races.map(raceId => WOW_RACES[raceId].name).join(', ')}
            </div>
          </div>
        </div>
      </div>

      {/* Horda */}
      <div
        onClick={() => !disabled && onSelect('HORDE')}
        className={`group ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
      >
        <div className={`wow-card p-8 h-full border-2 border-red-600 bg-gradient-to-br from-red-900/20 to-red-800/10 transition-all duration-300 ${
          !disabled ? 'hover:border-red-400 hover:from-red-800/30 hover:to-red-700/20' : ''
        }`}>
          <div className="text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-red-600 rounded-full flex items-center justify-center">
              <span className="text-4xl">{FACTIONS.HORDE.icon}</span>
            </div>
            <h3 className="text-3xl font-bold text-red-400 mb-4">
              {FACTIONS.HORDE.name}
            </h3>
            <p className="text-gray-300 mb-6">
              Fuertes y orgullosos. Unidos por el honor y la supervivencia en un mundo hostil.
            </p>
            <div className="text-sm text-gray-400">
              Razas: {FACTIONS.HORDE.races.map(raceId => WOW_RACES[raceId].name).join(', ')}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Componente de selección de raza con soporte para disabled
const RaceSelection = ({ faction, onSelect, onBack, disabled }) => {
  const factionData = FACTIONS[faction];
  const availableRaces = factionData.races.map(raceId => ({
    id: raceId,
    ...WOW_RACES[raceId]
  }));

  return (
    <div className="wow-card p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white">
            Elige tu Raza - {factionData.name}
          </h2>
          <p className="text-gray-400 mt-2">
            Cada raza tiene sus propias habilidades y características únicas
          </p>
          {disabled && (
            <div className="mt-4 p-3 bg-green-900/30 border border-green-500/50 rounded-lg">
              <p className="text-green-400">✅ Personaje creado exitosamente</p>
            </div>
          )}
        </div>
        <button 
          onClick={onBack} 
          className="wow-btn-secondary"
          disabled={disabled}
        >
          ← Cambiar Facción
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableRaces.map((race) => (
          <div
            key={race.id}
            onClick={() => !disabled && onSelect(race.id)}
            className={`wow-card p-6 border-2 transition-all duration-200 ${
              disabled 
                ? 'cursor-not-allowed opacity-50 border-gray-600' 
                : `cursor-pointer border-gray-600 hover:border-gray-400 ${
                    faction === 'ALLIANCE' 
                      ? 'hover:border-blue-400 hover:bg-blue-900/10' 
                      : 'hover:border-red-400 hover:bg-red-900/10'
                  }`
            }`}
          >
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center">
                <span className="text-3xl">{race.icon}</span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{race.name}</h3>
              <p className="text-gray-400 text-sm">
                {getShortRaceDescription(race.name)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Componente de selección de clase con soporte para disabled
const ClassSelection = ({ raceId, onSelect, onBack, disabled }) => {
  const race = WOW_RACES[raceId];
  const availableClassIds = RACE_CLASS_COMBINATIONS[raceId] || [];
  const availableClasses = availableClassIds.map(classId => ({
    id: classId,
    ...WOW_CLASSES[classId]
  }));

  return (
    <div className="wow-card p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-white">
            Elige tu Clase - {race.name}
          </h2>
          <p className="text-gray-400 mt-2">
            Tu clase determina tu rol en el combate y tus habilidades especiales
          </p>
          {disabled && (
            <div className="mt-4 p-3 bg-green-900/30 border border-green-500/50 rounded-lg">
              <p className="text-green-400">✅ Personaje creado exitosamente</p>
            </div>
          )}
        </div>
        <button 
          onClick={onBack} 
          className="wow-btn-secondary"
          disabled={disabled}
        >
          ← Cambiar Raza
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableClasses.map((characterClass) => (
          <div
            key={characterClass.id}
            onClick={() => !disabled && onSelect(characterClass.id)}
            className={`wow-card p-6 border-2 transition-all duration-200 ${
              disabled 
                ? 'cursor-not-allowed opacity-50 border-gray-600' 
                : 'cursor-pointer border-gray-600 hover:border-gray-400 hover:bg-gray-800/50'
            }`}
            style={{ '--class-color': characterClass.color }}
          >
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center">
                <span className="text-3xl">{characterClass.icon}</span>
              </div>
              <h3 className="text-xl font-bold mb-2" style={{ color: characterClass.color }}>
                {characterClass.name}
              </h3>
              <p className="text-gray-400 text-sm mb-4">
                {getClassDescription(characterClass.name)}
              </p>
              <div className="text-xs text-gray-500">
                Rol: {getClassRole(characterClass.name)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


// Componente de detalles finales
const CharacterDetails = ({ 
  raceId, 
  classId, 
  gender, 
  onGenderSelect, 
  formValidation, 
  onSubmit, 
  onBack, 
  loading,
  disabled
}) => {
  const race = WOW_RACES[raceId];
  const characterClass = WOW_CLASSES[classId];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="wow-card p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-white">Detalles del Personaje</h2>
            <button onClick={onBack} className="wow-btn-secondary">
              ← Cambiar Clase
            </button>
          </div>

          <form onSubmit={onSubmit} className="space-y-8">
            {/* Nombre */}
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Nombre del Personaje</h3>
              <FormField
                label="Nombre"
                name="name"
                value={formValidation.values.name}
                onChange={formValidation.handleChange}
                onBlur={formValidation.handleBlur}
                error={formValidation.errors?.name}
                touched={formValidation.touched?.name}
                placeholder="Escribe el nombre de tu personaje"
                maxLength={VALIDATION.CHARACTER_NAME.MAX_LENGTH}
                required
                className="text-lg"
              />
              <p className="mt-2 text-sm text-gray-400">
                El nombre debe ser único en el servidor. Entre {VALIDATION.CHARACTER_NAME.MIN_LENGTH} y {VALIDATION.CHARACTER_NAME.MAX_LENGTH} caracteres.
              </p>
            </div>

            {/* Género */}
            <div>
              <h3 className="text-xl font-bold text-white mb-4">Género</h3>
              <div className="grid grid-cols-2 gap-6">
                <div
                  onClick={() => onGenderSelect('male')}
                  className={`cursor-pointer p-6 rounded-lg border-2 text-center transition-all ${
                    gender === 'male'
                      ? 'border-blue-500 bg-blue-900/20'
                      : 'border-gray-600 hover:border-gray-500 hover:bg-gray-800/50'
                  }`}
                >
                  <div className="text-6xl mb-4">⚔️</div>
                  <div className="text-white font-bold text-lg">Masculino</div>
                </div>
                <div
                  onClick={() => onGenderSelect('female')}
                  className={`cursor-pointer p-6 rounded-lg border-2 text-center transition-all ${
                    gender === 'female'
                      ? 'border-blue-500 bg-blue-900/20'
                      : 'border-gray-600 hover:border-gray-500 hover:bg-gray-800/50'
                  }`}
                >
                  <div className="text-6xl mb-4">🏹</div>
                  <div className="text-white font-bold text-lg">Femenino</div>
                </div>
              </div>
            </div>

            <LoadingButton
              type="submit"
              loading={loading}
              loadingText="Creando personaje..."
              disabled={!formValidation.values.name || !gender}
              className="wow-btn-primary w-full py-4 text-lg"
            >
              ⚡ Crear Personaje
            </LoadingButton>
          </form>
        </div>
      </div>

      {/* Panel de resumen */}
      <div className="wow-card p-6">
        <h3 className="text-xl font-bold text-white mb-6">Resumen</h3>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Nombre</label>
            <div className="text-white font-bold text-xl">
              {formValidation.values.name || 'Sin especificar'}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Raza</label>
            <div className="text-blue-400 font-medium flex items-center gap-2">
              <span className="text-2xl">{race.icon}</span>
              {race.name}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Clase</label>
            <div className="font-medium flex items-center gap-2" style={{ color: characterClass.color }}>
              <span className="text-2xl">{characterClass.icon}</span>
              {characterClass.name}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Género</label>
            <div className="text-purple-400 font-medium">
              {gender === 'male' ? 'Masculino' : 
               gender === 'female' ? 'Femenino' : 'Sin seleccionar'}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-700">
            <div className="flex items-center gap-2 text-green-400">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm">Servidor Online</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Funciones auxiliares
const getShortRaceDescription = (raceName) => {
  const descriptions = {
    'Human': 'Versátiles y determinados',
    'Orc': 'Fuertes y honorables guerreros',
    'Dwarf': 'Resistentes montañeses',
    'Night Elf': 'Antiguos guardianes del bosque',
    'Undead': 'Liberados de la esclavitud',
    'Tauren': 'Nobles hijos de la tierra',
    'Gnome': 'Ingeniosos inventores',
    'Troll': 'Salvajes y místicos',
    'Blood Elf': 'Maestros de la magia',
    'Draenei': 'Exiliados bendecidos por la Luz'
  };
  return descriptions[raceName] || 'Raza misteriosa';
};

const getClassDescription = (className) => {
  const descriptions = {
    'Warrior': 'Maestros del combate cuerpo a cuerpo',
    'Paladin': 'Guerreros sagrados de la Luz',
    'Hunter': 'Maestros del combate a distancia',
    'Rogue': 'Asesinos sigilosos de las sombras',
    'Priest': 'Sanadores y maestros de la magia sagrada',
    'Death Knight': 'Caballeros oscuros de la no-muerte',
    'Shaman': 'Maestros de los elementos',
    'Mage': 'Maestros de la magia arcana',
    'Warlock': 'Invocadores de demonios',
    'Druid': 'Guardianes de la naturaleza'
  };
  return descriptions[className] || 'Clase misteriosa';
};

const getClassRole = (className) => {
  const roles = {
    'Warrior': 'Tanque/DPS',
    'Paladin': 'Tanque/Sanador/DPS',
    'Hunter': 'DPS a distancia',
    'Rogue': 'DPS cuerpo a cuerpo',
    'Priest': 'Sanador/DPS',
    'Death Knight': 'Tanque/DPS',
    'Shaman': 'Sanador/DPS',
    'Mage': 'DPS a distancia',
    'Warlock': 'DPS a distancia',
    'Druid': 'Tanque/Sanador/DPS'
  };
  return roles[className] || 'Híbrido';
};

export default CreateCharacterPage;