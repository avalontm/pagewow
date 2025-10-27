// src/utils/classColors.js
export const classColors = {
  'Death Knight': 'text-red-400',
  'Mage': 'text-cyan-400', 
  'Shaman': 'text-blue-400',
  'Warrior': 'text-yellow-400',
  'Paladin': 'text-pink-400',
  'Hunter': 'text-green-400',
  'Rogue': 'text-gray-300',
  'Priest': 'text-white',
  'Warlock': 'text-purple-400',
  'Druid': 'text-orange-400'
};

export const getClassColor = (className) => {
  return classColors[className] || 'text-gray-400';
};