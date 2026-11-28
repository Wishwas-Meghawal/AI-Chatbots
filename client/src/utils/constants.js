export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const BOT_ICONS = {
  'gym-bot': '💪',
  'gym': '💪',
  'coding-bot': '💻',
  'coding': '💻',
  'health-bot': '🌿',
  'health': '🌿',
  'creative-bot': '🎨',
  'tutor-bot': '📚',
  'default': '🤖',
};

export const getBotIcon = (slug = '') => {
  const normalized = slug.toLowerCase();
  return BOT_ICONS[normalized] || BOT_ICONS[normalized.replace(/-bot$/, '')] || BOT_ICONS.default;
};
