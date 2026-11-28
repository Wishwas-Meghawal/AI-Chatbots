export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const BOT_CATEGORIES = [
  { id: 'assistant', name: 'General Assistant', icon: '🤖' },
  { id: 'coder', name: 'Coding Assistant', icon: '💻' },
  { id: 'creative', name: 'Creative Writer', icon: '🎨' },
  { id: 'tutor', name: 'Academic Tutor', icon: '📚' },
];

export const TOKEN_STORAGE_KEY = 'chat_auth_token';
