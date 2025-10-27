// src/pages/StorePage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { useToastContext as useToast } from '../components/common/ToastProvider';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { LoadingButton } from '../components/common/LoadingButton';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { storeService } from '../services/storeService';
import { ROUTES } from '../utils/constants';

// Categorías de la tienda - Equipamiento básico para empezar end-game
const STORE_CATEGORIES = {
  FEATURED: { id: 'featured', name: 'Destacados', icon: '⭐', color: 'orange' },
  STARTER_GEAR: { id: 'starter_gear', name: 'Equipamiento Básico', icon: '🎽', color: 'blue' },
  WEAPONS: { id: 'weapons', name: 'Armas Básicas', icon: '⚔️', color: 'red' },
  ARMOR: { id: 'armor', name: 'Armaduras Básicas', icon: '🛡️', color: 'purple' },
  ACCESSORIES: { id: 'accessories', name: 'Accesorios', icon: '💍', color: 'yellow' },
  SERVICES: { id: 'services', name: 'Servicios', icon: '⚙️', color: 'cyan' },
  MOUNTS: { id: 'mounts', name: 'Monturas', icon: '🐎', color: 'green' },
  PETS: { id: 'pets', name: 'Mascotas', icon: '🐾', color: 'pink' },
  COSMETIC: { id: 'cosmetic', name: 'Cosmético', icon: '👕', color: 'indigo' },
  CONSUMABLES: { id: 'consumables', name: 'Consumibles', icon: '🧪', color: 'emerald' },
  PROFESSION: { id: 'profession', name: 'Profesiones', icon: '🔨', color: 'amber' },
  GOLD: { id: 'gold', name: 'Oro del Juego', icon: '🪙', color: 'yellow' }
};

// Raridades de items - Enfocado en gear básico
const ITEM_QUALITY = {
  0: { name: 'Pobre', color: '#9d9d9d', bgColor: '#9d9d9d20' },
  1: { name: 'Común', color: '#ffffff', bgColor: '#ffffff20' },
  2: { name: 'Poco común', color: '#1eff00', bgColor: '#1eff0020' },
  3: { name: 'Raro', color: '#0070dd', bgColor: '#0070dd20' },
  4: { name: 'Épico', color: '#a335ee', bgColor: '#a335ee20' },
  5: { name: 'Legendario', color: '#ff8000', bgColor: '#ff800020' }
};

// Tipos de gear disponibles
const GEAR_TYPES = {
  STARTER_SET: { name: 'Set de Inicio', description: 'Equipamiento básico para empezar raids' },
  PVP_STARTER: { name: 'Set PvP Básico', description: 'Gear inicial para PvP competitivo' },
  DUNGEON_READY: { name: 'Listo para Dungeons', description: 'Equipamiento para mazmorras heroicas' },
  PREVIOUS_TIER: { name: 'Tier Anterior', description: 'Equipamiento de expansiones previas' }
};

const StorePage = () => {
  const { user, loading: authLoading } = useAuth();
  const { showSuccess, showError, showInfo } = useToast();
  const { loading, execute } = useApi();
  const navigate = useNavigate();

  // Estados principales
  const [selectedCategory, setSelectedCategory] = useState('featured');
  const [items, setItems] = useState([]);
  const [userBalance, setUserBalance] = useState({ gems: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [userPurchases, setUserPurchases] = useState([]);
  const [selectedCharacter, setSelectedCharacter] = useState(null);
  const [cartItems, setCartItems] = useState([]);

  // Estados del modal de compra
  const [purchaseModal, setPurchaseModal] = useState({
    isOpen: false,
    item: null,
    quantity: 1,
    loading: false
  });

  // Estados del carrito
  const [cartModal, setCartModal] = useState({
    isOpen: false,
    loading: false
  });

  // Cargar datos iniciales
  useEffect(() => {
    if (user) {
      loadStoreData();
      loadUserBalance();
      loadUserPurchases();
    }
  }, [user, selectedCategory]);

  // Funciones de carga de datos
  const loadStoreData = async () => {
    await execute(
      () => storeService.getItems({ category: selectedCategory, search: searchTerm, sort: sortBy }),
      {
        onSuccess: (data) => {
          setItems(data.items || []);
        },
        onError: (error) => {
          showError(`Error al cargar items: ${error.message}`);
        }
      }
    );
  };

  const loadUserBalance = async () => {
    await execute(
      () => storeService.getUserBalance(),
      {
        onSuccess: (data) => {
          setUserBalance({ gems: data.balance?.gems || 0 });
        },
        onError: (error) => {
          console.error('Error loading user balance:', error);
        }
      }
    );
  };

  const loadUserPurchases = async () => {
    await execute(
      () => storeService.getUserPurchases(),
      {
        onSuccess: (data) => {
          setUserPurchases(data.purchases || []);
        },
        onError: (error) => {
          console.error('Error loading user purchases:', error);
        }
      }
    );
  };

  // Función de búsqueda con debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) loadStoreData();
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Handlers
  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId);
    setSearchTerm('');
  };

  const handleSortChange = (sortOption) => {
    setSortBy(sortOption);
    loadStoreData();
  };

  const addToCart = (item, quantity = 1) => {
    const existingItem = cartItems.find(cartItem => cartItem.id === item.id);
    
    if (existingItem) {
      setCartItems(cartItems.map(cartItem =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + quantity }
          : cartItem
      ));
    } else {
      setCartItems([...cartItems, { ...item, quantity }]);
    }
    
    showInfo(`${item.name} agregado al carrito`);
  };

  const removeFromCart = (itemId) => {
    setCartItems(cartItems.filter(item => item.id !== itemId));
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    
    setCartItems(cartItems.map(item =>
      item.id === itemId ? { ...item, quantity } : item
    ));
  };

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handlePurchaseClick = (item) => {
    if (item.type === 'service' && (!user.characters || user.characters.length === 0)) {
      showError('Necesitas tener al menos un personaje para usar servicios');
      return;
    }

    setPurchaseModal({
      isOpen: true,
      item,
      quantity: 1,
      loading: false
    });

    if (!selectedCharacter && user.characters && user.characters.length > 0) {
      setSelectedCharacter(user.characters[0]);
    }
  };

  const handlePurchaseConfirm = async () => {
    const { item, quantity } = purchaseModal;
    const totalCost = item.price * quantity;

    if (userBalance.gems < totalCost) {
      showError('No tienes suficientes gemas para esta compra');
      return;
    }

    if ((item.requires_character || item.type === 'service') && !selectedCharacter) {
      showError('Debes seleccionar un personaje para este item/servicio');
      return;
    }

    setPurchaseModal(prev => ({ ...prev, loading: true }));

    await execute(
      () => storeService.purchaseItem({
        itemId: item.id,
        characterId: selectedCharacter?.guid,
        quantity: quantity,
        serviceType: item.service_type
      }),
      {
        onSuccess: (data) => {
          let successMessage = `${item.name} adquirido exitosamente!`;
          
          if (item.type === 'service') {
            successMessage += ' El servicio será procesado en las próximas horas.';
          } else if (selectedCharacter) {
            successMessage += ` Será entregado cuando ${selectedCharacter.name} entre al juego.`;
          }
          
          showSuccess(successMessage);
          
          setUserBalance(prev => ({
            gems: prev.gems - totalCost
          }));
          
          setPurchaseModal({ isOpen: false, item: null, quantity: 1, loading: false });
          loadUserPurchases();
        },
        onError: (error) => {
          showError(`Error al realizar compra: ${error.message}`);
          setPurchaseModal(prev => ({ ...prev, loading: false }));
        }
      }
    );
  };

  const handleCartCheckout = async () => {
    if (cartItems.length === 0) {
      showError('El carrito está vacío');
      return;
    }

    const totalCost = getCartTotal();
    if (userBalance.gems < totalCost) {
      showError('No tienes suficientes gemas para esta compra');
      return;
    }

    if (!selectedCharacter) {
      showError('Debes seleccionar un personaje para recibir los items');
      return;
    }

    setCartModal(prev => ({ ...prev, loading: true }));

    await execute(
      () => storeService.purchaseMultipleItems({
        items: cartItems.map(item => ({
          itemId: item.id,
          quantity: item.quantity
        })),
        characterId: selectedCharacter.guid
      }),
      {
        onSuccess: (data) => {
          showSuccess(`Compra de ${cartItems.length} items realizada exitosamente! Los items serán entregados cuando ${selectedCharacter.name} entre al juego.`);
          
          setUserBalance(prev => ({
            gems: prev.gems - totalCost
          }));
          
          setCartItems([]);
          setCartModal({ isOpen: false, loading: false });
          loadUserPurchases();
        },
        onError: (error) => {
          showError(`Error al procesar el carrito: ${error.message}`);
          setCartModal(prev => ({ ...prev, loading: false }));
        }
      }
    );
  };

  const closePurchaseModal = () => {
    if (!purchaseModal.loading) {
      setPurchaseModal({ isOpen: false, item: null, quantity: 1, loading: false });
    }
  };

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="large" text="Cargando tienda..." />
      </div>
    );
  }

  // Auth check
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="wow-card p-8 max-w-md">
            <h2 className="text-xl font-bold text-white mb-4">Acceso Requerido</h2>
            <p className="text-gray-400 mb-6">Debes estar conectado para acceder a la tienda.</p>
            <LoadingButton onClick={() => navigate(ROUTES.LOGIN)} className="wow-btn-primary">
              Iniciar Sesión
            </LoadingButton>
          </div>
        </div>
      </div>
    );
  }

  // Items filtrados y ordenados
  const filteredItems = items
    .filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'price_asc': return a.price - b.price;
        case 'price_desc': return b.price - a.price;
        case 'quality': return (b.quality || 0) - (a.quality || 0);
        case 'item_level': return (b.item_level || 0) - (a.item_level || 0);
        case 'name':
        default: return a.name.localeCompare(b.name);
      }
    });

  // Obtener la categoría actual de manera segura
  const getCurrentCategory = () => {
    const category = Object.values(STORE_CATEGORIES).find(cat => cat.id === selectedCategory);
    return category || STORE_CATEGORIES.FEATURED;
  };

  const currentCategory = getCurrentCategory();

  return (
    <ErrorBoundary>
      <div className="min-h-screen py-8 px-4 bg-gradient-to-b from-gray-900 to-black">
        <div className="max-w-7xl mx-auto">
          
          {/* Header */}
          <div className="wow-card p-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold text-white mb-2">Tienda del Servidor</h1>
                <p className="text-gray-400">Equipamiento básico y servicios para tu aventura</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="text-xs px-3 py-1 bg-blue-900/30 text-blue-400 rounded-full border border-blue-500/30">
                    ⚖️ Equipamiento balanceado
                  </span>
                  <span className="text-xs px-3 py-1 bg-green-900/30 text-green-400 rounded-full border border-green-500/30">
                    📈 Progresión justa
                  </span>
                  <span className="text-xs px-3 py-1 bg-purple-900/30 text-purple-400 rounded-full border border-purple-500/30">
                    🎯 Inicio de end-game
                  </span>
                </div>
              </div>
              
              {/* Balance y carrito */}
              <div className="flex items-center gap-4">
                {/* Balance de gemas */}
                <div className="wow-card p-4 bg-gradient-to-r from-purple-900/30 to-purple-800/20 border border-purple-500/30">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">💎</span>
                    <div>
                      <div className="text-purple-400 font-bold text-xl">{userBalance.gems.toLocaleString()}</div>
                      <div className="text-xs text-gray-400">Gemas</div>
                    </div>
                  </div>
                </div>

                {/* Carrito */}
                {cartItems.length > 0 && (
                  <button
                    onClick={() => setCartModal({ isOpen: true, loading: false })}
                    className="relative wow-card p-4 bg-gradient-to-r from-green-900/30 to-green-800/20 border border-green-500/30 hover:bg-green-800/40 transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🛒</span>
                      <div className="text-left">
                        <div className="text-green-400 font-bold">{cartItems.length}</div>
                        <div className="text-xs text-gray-400">Items</div>
                      </div>
                    </div>
                    <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                      {cartItems.reduce((total, item) => total + item.quantity, 0)}
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* Sidebar - Categorías y filtros */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Categorías */}
              <div className="wow-card p-4">
                <h3 className="text-lg font-bold text-white mb-4">Categorías</h3>
                <div className="space-y-2">
                  {Object.values(STORE_CATEGORIES).map((category) => (
                    <button
                      key={category.id}
                      onClick={() => handleCategoryChange(category.id)}
                      className={`w-full p-3 rounded-lg text-left transition-all flex items-center gap-3 ${
                        selectedCategory === category.id
                          ? `bg-${category.color}-600/30 border border-${category.color}-500/50 text-${category.color}-400`
                          : 'bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 hover:text-white'
                      }`}
                    >
                      <span className="text-xl">{category.icon}</span>
                      <span className="font-medium text-sm">{category.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Filtros */}
              <div className="wow-card p-4">
                <h3 className="text-lg font-bold text-white mb-4">Filtros</h3>
                
                {/* Búsqueda */}
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="Buscar items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-purple-500 focus:outline-none"
                  />
                </div>

                {/* Ordenamiento */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Ordenar por
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:outline-none"
                  >
                    <option value="name">Nombre</option>
                    <option value="price_asc">Precio (menor a mayor)</option>
                    <option value="price_desc">Precio (mayor a menor)</option>
                    <option value="quality">Calidad</option>
                    <option value="item_level">Nivel de item</option>
                  </select>
                </div>
              </div>

              {/* Info sobre el sistema */}
              <div className="wow-card p-4 bg-gradient-to-br from-blue-900/20 to-blue-800/10 border border-blue-500/30">
                <h3 className="text-lg font-bold text-blue-400 mb-3">💎 Sistema de Gemas</h3>
                <div className="space-y-2 text-sm text-gray-300">
                  <div className="flex items-start gap-2">
                    <span className="text-green-400 text-lg">✓</span>
                    <div>
                      <div className="font-medium">Equipamiento balanceado</div>
                      <div className="text-xs text-gray-400">Gear básico para empezar el contenido de nivel máximo</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-400 text-lg">✓</span>
                    <div>
                      <div className="font-medium">Progresión natural</div>
                      <div className="text-xs text-gray-400">Siempre podrás obtener mejores upgrades jugando</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-yellow-400 text-lg">⚡</span>
                    <div>
                      <div className="font-medium">Servicios de conveniencia</div>
                      <div className="text-xs text-gray-400">Ahorra tiempo con nuestros servicios</div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 pt-3 border-t border-blue-500/20">
                  <div className="text-xs text-gray-400 mb-2">¿Cómo obtener gemas?</div>
                  <div className="space-y-1 text-xs">
                    <div>• Votando diariamente</div>
                    <div>• Participando en eventos</div>
                    <div>• Completando logros</div>
                    <div>• Donaciones al servidor</div>
                  </div>
                </div>
              </div>

              {/* Compras recientes */}
              {userPurchases.length > 0 && (
                <div className="wow-card p-4">
                  <h3 className="text-lg font-bold text-white mb-4">Compras Recientes</h3>
                  <div className="space-y-3">
                    {userPurchases.slice(0, 5).map((purchase) => (
                      <div key={purchase.id} className="flex items-center gap-3 p-2 bg-gray-800/50 rounded-lg">
                        <div className="w-8 h-8 bg-gray-700 rounded flex-shrink-0 flex items-center justify-center">
                          {purchase.item_type === 'service' ? '⚙️' : '📦'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-white text-sm font-medium truncate">
                            {purchase.item_name}
                          </div>
                          <div className="text-gray-400 text-xs">
                            {purchase.delivered ? '✅ Entregado' : '⏳ Pendiente'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Contenido principal - Items */}
            <div className="lg:col-span-3">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <LoadingSpinner size="large" text="Cargando items..." />
                </div>
              ) : (
                <>
                  {/* Header de resultados */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="text-gray-400">
                      {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} encontrado{filteredItems.length !== 1 ? 's' : ''}
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-sm text-gray-500">
                        Categoría: {currentCategory.name}
                      </div>
                      {selectedCategory === 'starter_gear' && (
                        <div className="text-xs px-2 py-1 bg-blue-900/30 text-blue-400 rounded-full border border-blue-500/30">
                          🎯 Perfecto para empezar raids
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Grid de items */}
                  {filteredItems.length === 0 ? (
                    <div className="wow-card p-12 text-center">
                      <div className="text-6xl mb-4">🔍</div>
                      <h3 className="text-xl font-bold text-white mb-2">No se encontraron items</h3>
                      <p className="text-gray-400">
                        Intenta cambiar la categoría o ajustar los filtros de búsqueda
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {filteredItems.map((item) => (
                        <ItemCard
                          key={item.id}
                          item={item}
                          onPurchase={handlePurchaseClick}
                          onAddToCart={addToCart}
                          userBalance={userBalance}
                          isInCart={cartItems.some(cartItem => cartItem.id === item.id)}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal de compra individual */}
      {purchaseModal.isOpen && (
        <PurchaseModal
          item={purchaseModal.item}
          quantity={purchaseModal.quantity}
          setQuantity={(qty) => setPurchaseModal(prev => ({ ...prev, quantity: qty }))}
          characters={user.characters || []}
          selectedCharacter={selectedCharacter}
          onCharacterSelect={setSelectedCharacter}
          userBalance={userBalance}
          loading={purchaseModal.loading}
          onConfirm={handlePurchaseConfirm}
          onCancel={closePurchaseModal}
        />
      )}

      {/* Modal del carrito */}
      {cartModal.isOpen && (
        <CartModal
          cartItems={cartItems}
          characters={user.characters || []}
          selectedCharacter={selectedCharacter}
          onCharacterSelect={setSelectedCharacter}
          userBalance={userBalance}
          loading={cartModal.loading}
          onUpdateQuantity={updateCartQuantity}
          onRemoveItem={removeFromCart}
          onCheckout={handleCartCheckout}
          onCancel={() => setCartModal({ isOpen: false, loading: false })}
          cartTotal={getCartTotal()}
        />
      )}
    </ErrorBoundary>
  );
};

// Componente ItemCard
const ItemCard = ({ item, onPurchase, onAddToCart, userBalance, isInCart }) => {
  const qualityInfo = ITEM_QUALITY[item.quality || 1];
  const canAfford = userBalance.gems >= item.price;
  const isService = item.type === 'service';
  const isGear = ['weapon', 'armor', 'accessory'].includes(item.type);

  return (
    <div className={`wow-card p-4 hover:bg-gray-800/50 transition-all duration-200 ${
      isService ? 'border-l-4 border-cyan-500' : ''
    } ${isGear ? 'border-l-4 border-blue-500' : ''}`}>
      
      {/* Header del item */}
      <div className="flex items-start gap-3 mb-4">
        <div className="w-16 h-16 bg-gray-700 rounded-lg flex-shrink-0 flex items-center justify-center text-2xl relative">
          {isService ? '⚙️' : (item.icon || getItemIcon(item.type, item.subtype))}
          {item.item_level && !isService && (
            <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {item.item_level}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 
            className="font-bold text-lg leading-tight mb-1" 
            style={{ color: qualityInfo.color }}
          >
            {item.name}
          </h3>
          
          <div className="flex flex-wrap gap-2 mb-2">
            {isService && (
              <span className="text-xs px-2 py-1 bg-cyan-600/30 text-cyan-400 rounded-full border border-cyan-500/30">
                SERVICIO
              </span>
            )}
            
            {isGear && (
              <span className="text-xs px-2 py-1 bg-blue-600/30 text-blue-400 rounded-full border border-blue-500/30">
                GEAR
              </span>
            )}
            
            {item.item_level && !isService && (
              <span className="text-xs px-2 py-1 bg-gray-600/30 text-gray-300 rounded-full">
                iLvl {item.item_level}
              </span>
            )}
          </div>
          
          {qualityInfo && !isService && (
            <div 
              className="text-xs px-2 py-1 rounded-full inline-block"
              style={{ 
                color: qualityInfo.color, 
                backgroundColor: qualityInfo.bgColor,
                border: `1px solid ${qualityInfo.color}30`
              }}
            >
              {qualityInfo.name}
            </div>
          )}
        </div>
      </div>

      {/* Descripción */}
      <p className="text-gray-300 text-sm mb-4 line-clamp-3">
        {item.description}
      </p>

      {/* Tags especiales */}
      <div className="flex flex-wrap gap-2 mb-4">
        {item.bind_type === 'account' && (
          <span className="text-xs px-2 py-1 bg-blue-900/30 text-blue-400 rounded-full border border-blue-500/30">
            Ligado a cuenta
          </span>
        )}
        {item.unique && (
          <span className="text-xs px-2 py-1 bg-orange-900/30 text-orange-400 rounded-full border border-orange-500/30">
            Único
          </span>
        )}
        {item.limited_time && (
          <span className="text-xs px-2 py-1 bg-red-900/30 text-red-400 rounded-full border border-red-500/30">
            ⏰ Limitado
          </span>
        )}
        {item.starter_friendly && (
          <span className="text-xs px-2 py-1 bg-green-900/30 text-green-400 rounded-full border border-green-500/30">
            ⭐ Ideal para comenzar
          </span>
        )}
      </div>

      {/* Stats si los tiene */}
      {item.stats && Object.keys(item.stats).length > 0 && (
        <div className="mb-4 p-3 bg-gray-800/30 rounded-lg">
          <div className="text-xs text-gray-400 mb-2">Estadísticas:</div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {Object.entries(item.stats).slice(0, 4).map(([stat, value]) => (
              <div key={stat} className="flex justify-between">
                <span className="text-gray-400 truncate">{stat}:</span>
                <span className="text-green-400 font-medium">+{value}</span>
              </div>
            ))}
            {Object.keys(item.stats).length > 4 && (
              <div className="col-span-2 text-xs text-gray-500 text-center">
                +{Object.keys(item.stats).length - 4} estadísticas más...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Información de set si aplica */}
      {item.set_name && (
        <div className="mb-4 p-3 bg-purple-900/20 rounded-lg border border-purple-500/30">
          <div className="text-xs text-purple-400 mb-1">Parte del set:</div>
          <div className="text-sm font-medium text-purple-300">{item.set_name}</div>
          {item.set_pieces && (
            <div className="text-xs text-gray-400 mt-1">{item.set_pieces} piezas disponibles</div>
          )}
        </div>
      )}

      {/* Footer con precio y botones */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-xl">💎</span>
          <span className="text-lg font-bold text-white">
            {item.price.toLocaleString()}
          </span>
        </div>
        
        <div className="flex gap-2">
          {!isService && canAfford && (
            <button
              onClick={() => onAddToCart(item)}
              className={`px-3 py-2 rounded-lg font-medium transition-all text-sm ${
                isInCart
                  ? 'bg-green-700 text-green-200 cursor-default'
                  : 'bg-gray-600 hover:bg-gray-500 text-white'
              }`}
              disabled={isInCart}
            >
              {isInCart ? '✓' : '🛒'}
            </button>
          )}
          
          <button
            onClick={() => onPurchase(item)}
            disabled={!canAfford}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              canAfford
                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }`}
          >
            {canAfford ? (isService ? 'Adquirir' : 'Comprar') : 'Sin fondos'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Función helper para iconos
const getItemIcon = (type, subtype) => {
  const iconMap = {
    weapon: {
      sword: '⚔️',
      axe: '🪓',
      mace: '🔨',
      bow: '🏹',
      staff: '🔮',
      default: '⚔️'
    },
    armor: {
      helmet: '⛑️',
      chest: '🛡️',
      legs: '👖',
      feet: '👢',
      gloves: '🧤',
      default: '🛡️'
    },
    accessory: {
      ring: '💍',
      trinket: '🔸',
      necklace: '📿',
      default: '💍'
    },
    mount: '🐎',
    pet: '🐾',
    consumable: '🧪',
    profession: '🔨',
    cosmetic: '👕',
    gold: '🪙',
    default: '📦'
  };

  if (type && iconMap[type]) {
    if (typeof iconMap[type] === 'object') {
      return iconMap[type][subtype] || iconMap[type].default;
    }
    return iconMap[type];
  }
  return iconMap.default;
};

// Modal de compra individual
const PurchaseModal = ({
  item,
  quantity,
  setQuantity,
  characters,
  selectedCharacter,
  onCharacterSelect,
  userBalance,
  loading,
  onConfirm,
  onCancel
}) => {
  if (!item) return null;

  const qualityInfo = ITEM_QUALITY[item.quality || 1];
  const totalCost = item.price * quantity;
  const canAfford = userBalance.gems >= totalCost;
  const isService = item.type === 'service';
  const requiresCharacter = item.requires_character || isService || ['weapon', 'armor', 'accessory'].includes(item.type);

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="wow-card p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">
            {isService ? 'Confirmar Servicio' : 'Confirmar Compra'}
          </h2>
          <button
            onClick={onCancel}
            disabled={loading}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Item info */}
        <div className={`flex items-start gap-4 mb-6 p-4 rounded-lg ${
          isService 
            ? 'bg-cyan-800/20 border border-cyan-500/30' 
            : 'bg-gray-800/30'
        }`}>
          <div className="w-20 h-20 bg-gray-700 rounded-lg flex-shrink-0 flex items-center justify-center text-3xl relative">
            {isService ? '⚙️' : (item.icon || getItemIcon(item.type, item.subtype))}
            {item.item_level && !isService && (
              <div className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold">
                {item.item_level}
              </div>
            )}
          </div>
          <div className="flex-1">
            <h3 
              className="text-xl font-bold mb-2" 
              style={{ color: qualityInfo?.color || '#ffffff' }}
            >
              {item.name}
            </h3>
            <p className="text-gray-300 text-sm mb-3">{item.description}</p>
            
            <div className="flex flex-wrap gap-2">
              {isService && (
                <span className="text-xs px-2 py-1 bg-cyan-600/30 text-cyan-400 rounded-full border border-cyan-500/30">
                  SERVICIO
                </span>
              )}
              
              {qualityInfo && !isService && (
                <span 
                  className="text-xs px-2 py-1 rounded-full border"
                  style={{ 
                    color: qualityInfo.color, 
                    backgroundColor: qualityInfo.bgColor,
                    borderColor: `${qualityInfo.color}30`
                  }}
                >
                  {qualityInfo.name}
                </span>
              )}

              {item.starter_friendly && (
                <span className="text-xs px-2 py-1 bg-green-600/30 text-green-400 rounded-full border border-green-500/30">
                  ⭐ Starter Friendly
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Stats del item si los tiene */}
        {item.stats && Object.keys(item.stats).length > 0 && (
          <div className="mb-6 p-4 bg-gray-800/50 rounded-lg">
            <div className="text-sm text-gray-400 mb-3">Estadísticas del item:</div>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(item.stats).map(([stat, value]) => (
                <div key={stat} className="flex justify-between items-center">
                  <span className="text-gray-300">{stat}:</span>
                  <span className="text-green-400 font-bold">+{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cantidad (solo para items, no servicios) */}
        {!isService && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Cantidad
            </label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={loading || quantity <= 1}
                className="w-10 h-10 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center text-white disabled:opacity-50"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="99"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                disabled={loading}
                className="w-20 text-center p-2 bg-gray-800 border border-gray-600 rounded-lg text-white"
              />
              <button
                onClick={() => setQuantity(Math.min(99, quantity + 1))}
                disabled={loading || quantity >= 99}
                className="w-10 h-10 bg-gray-700 hover:bg-gray-600 rounded-lg flex items-center justify-center text-white disabled:opacity-50"
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* Selección de personaje */}
        {requiresCharacter && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-400 mb-2">
              {isService ? 'Aplicar servicio a' : 'Entregar a personaje'}
            </label>
            <select
              value={selectedCharacter?.guid || ''}
              onChange={(e) => {
                const character = characters.find(char => char.guid === parseInt(e.target.value));
                onCharacterSelect(character);
              }}
              disabled={loading}
              className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:outline-none"
            >
              <option value="">Selecciona un personaje</option>
              {characters.map((character) => (
                <option key={character.guid} value={character.guid}>
                  {character.name} (Nivel {character.level}) - {character.race} {character.class}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Advertencia para servicios */}
        {isService && (
          <div className="mb-6 p-4 bg-yellow-900/20 border border-yellow-500/50 rounded-lg">
            <div className="flex items-start gap-2 text-yellow-400">
              <span className="text-xl">⚠️</span>
              <div className="text-sm">
                <div className="font-medium mb-1">Importante sobre servicios:</div>
                <ul className="space-y-1 text-xs">
                  <li>• Los servicios son procesados manualmente</li>
                  <li>• Tiempo de procesamiento: 24-48 horas</li>
                  <li>• Verifica que el personaje seleccionado sea correcto</li>
                  <li>• Los servicios no son reembolsables</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Resumen de costos */}
        <div className="mb-6 p-4 bg-gray-800/50 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-400">Precio {isService ? 'del servicio' : 'unitario'}:</span>
            <div className="flex items-center gap-2">
              <span>💎</span>
              <span className="text-white">{item.price.toLocaleString()}</span>
            </div>
          </div>
          
          {!isService && (
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400">Cantidad:</span>
              <span className="text-white">x{quantity}</span>
            </div>
          )}
          
          <div className="flex justify-between items-center pt-2 border-t border-gray-700">
            <span className="text-white font-bold">Total:</span>
            <div className="flex items-center gap-2">
              <span>💎</span>
              <span className="text-white font-bold text-lg">{totalCost.toLocaleString()}</span>
            </div>
          </div>
          
          {/* Balance actual */}
          <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-700">
            <span className="text-gray-400">Tu balance:</span>
            <div className="flex items-center gap-2">
              <span>💎</span>
              <span className={`font-medium ${canAfford ? 'text-green-400' : 'text-red-400'}`}>
                {userBalance.gems.toLocaleString()}
              </span>
            </div>
          </div>
          
          {/* Balance después de la compra */}
          {canAfford && (
            <div className="flex justify-between items-center mt-2 text-sm">
              <span className="text-gray-500">Balance restante:</span>
              <div className="flex items-center gap-1">
                <span className="text-sm">💎</span>
                <span className="text-purple-400 font-medium">
                  {(userBalance.gems - totalCost).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>

        {!canAfford && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
            <div className="flex items-center gap-2 text-red-400">
              <span>⚠️</span>
              <span>No tienes suficientes gemas para esta {isService ? 'adquisición' : 'compra'}</span>
            </div>
            <div className="text-xs text-gray-400 mt-2">
              Necesitas {(totalCost - userBalance.gems).toLocaleString()} gemas adicionales
            </div>
          </div>
        )}

        {/* Botones */}
        <div className="flex gap-4">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-all disabled:opacity-50"
          >
            Cancelar
          </button>
          <LoadingButton
            onClick={onConfirm}
            loading={loading}
            disabled={!canAfford || (requiresCharacter && !selectedCharacter)}
            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-all disabled:opacity-50"
            loadingText="Procesando..."
          >
            {isService ? 'Adquirir Servicio' : 'Confirmar Compra'}
          </LoadingButton>
        </div>
      </div>
    </div>
  );
};

// Modal del carrito de compras
const CartModal = ({
  cartItems,
  characters,
  selectedCharacter,
  onCharacterSelect,
  userBalance,
  loading,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onCancel,
  cartTotal
}) => {
  const canAfford = userBalance.gems >= cartTotal;
  
  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="wow-card p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Carrito de Compras</h2>
          <button
            onClick={onCancel}
            disabled={loading}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ✕
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🛒</div>
            <h3 className="text-xl font-bold text-white mb-2">El carrito está vacío</h3>
            <p className="text-gray-400">Agrega algunos items para continuar</p>
          </div>
        ) : (
          <>
            {/* Lista de items en el carrito */}
            <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
              {cartItems.map((item) => {
                const qualityInfo = ITEM_QUALITY[item.quality || 1];
                const itemTotal = item.price * item.quantity;
                
                return (
                  <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-800/30 rounded-lg">
                    <div className="w-12 h-12 bg-gray-700 rounded-lg flex-shrink-0 flex items-center justify-center">
                      {item.icon || getItemIcon(item.type, item.subtype)}
                    </div>
                    
                    <div className="flex-1">
                      <h4 
                        className="font-bold mb-1"
                        style={{ color: qualityInfo.color }}
                      >
                        {item.name}
                      </h4>
                      <div className="text-sm text-gray-400">
                        {item.price.toLocaleString()} 💎 cada uno
                      </div>
                    </div>

                    {/* Controles de cantidad */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                        disabled={loading}
                        className="w-8 h-8 bg-gray-600 hover:bg-gray-500 rounded flex items-center justify-center text-white disabled:opacity-50"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-white font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                        disabled={loading || item.quantity >= 99}
                        className="w-8 h-8 bg-gray-600 hover:bg-gray-500 rounded flex items-center justify-center text-white disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>

                    {/* Precio total del item */}
                    <div className="text-right min-w-0">
                      <div className="font-bold text-white">
                        {itemTotal.toLocaleString()} 💎
                      </div>
                    </div>

                    {/* Botón eliminar */}
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      disabled={loading}
                      className="text-red-400 hover:text-red-300 disabled:opacity-50"
                    >
                      🗑️
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Selección de personaje */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Entregar items a personaje
              </label>
              <select
                value={selectedCharacter?.guid || ''}
                onChange={(e) => {
                  const character = characters.find(char => char.guid === parseInt(e.target.value));
                  onCharacterSelect(character);
                }}
                disabled={loading}
                className="w-full p-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:border-purple-500 focus:outline-none"
              >
                <option value="">Selecciona un personaje</option>
                {characters.map((character) => (
                  <option key={character.guid} value={character.guid}>
                    {character.name} (Nivel {character.level}) - {character.race} {character.class}
                  </option>
                ))}
              </select>
            </div>

            {/* Resumen del carrito */}
            <div className="bg-gray-800/50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400">Items en carrito:</span>
                <span className="text-white">{cartItems.length}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400">Cantidad total:</span>
                <span className="text-white">
                  {cartItems.reduce((total, item) => total + item.quantity, 0)} unidades
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-700">
                <span className="text-white font-bold text-lg">Total:</span>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">💎</span>
                  <span className="text-white font-bold text-xl">
                    {cartTotal.toLocaleString()}
                  </span>
                </div>
              </div>
              
              {/* Balance actual */}
              <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-700">
                <span className="text-gray-400">Tu balance:</span>
                <div className="flex items-center gap-2">
                  <span>💎</span>
                  <span className={`font-medium ${canAfford ? 'text-green-400' : 'text-red-400'}`}>
                    {userBalance.gems.toLocaleString()}
                  </span>
                </div>
              </div>
              
              {/* Balance después de la compra */}
              {canAfford && (
                <div className="flex justify-between items-center mt-2 text-sm">
                  <span className="text-gray-500">Balance restante:</span>
                  <div className="flex items-center gap-1">
                    <span className="text-sm">💎</span>
                    <span className="text-purple-400 font-medium">
                      {(userBalance.gems - cartTotal).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {!canAfford && (
              <div className="mb-6 p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
                <div className="flex items-center gap-2 text-red-400">
                  <span>⚠️</span>
                  <span>No tienes suficientes gemas para esta compra</span>
                </div>
                <div className="text-xs text-gray-400 mt-2">
                  Necesitas {(cartTotal - userBalance.gems).toLocaleString()} gemas adicionales
                </div>
              </div>
            )}

            {/* Botones */}
            <div className="flex gap-4">
              <button
                onClick={onCancel}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-all disabled:opacity-50"
              >
                Continuar Comprando
              </button>
              <LoadingButton
                onClick={onCheckout}
                loading={loading}
                disabled={!canAfford || !selectedCharacter || cartItems.length === 0}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-all disabled:opacity-50"
                loadingText="Procesando..."
              >
                Finalizar Compra ({cartTotal.toLocaleString()} 💎)
              </LoadingButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StorePage;