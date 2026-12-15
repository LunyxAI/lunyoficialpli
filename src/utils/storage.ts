import { ChatSession, AppSettings } from '../types';
import { DEFAULT_SETTINGS } from './constants';

const SESSIONS_KEY = 'lunyx_chat_sessions_v1';
const CURRENT_SESSION_ID_KEY = 'lunyx_current_session_id_v1';
const SETTINGS_KEY = 'lunyx_settings_v1';

export function loadStoredSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredSessions(sessions: ChatSession[]): void {
  try {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error('Failed to save chat sessions to localStorage:', e);
  }
}

export function loadCurrentSessionId(): string | null {
  try {
    return localStorage.getItem(CURRENT_SESSION_ID_KEY);
  } catch {
    return null;
  }
}

export function saveCurrentSessionId(id: string): void {
  try {
    localStorage.setItem(CURRENT_SESSION_ID_KEY, id);
  } catch (e) {
    console.error('Failed to save current session id:', e);
  }
}

export function loadStoredSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage:', e);
  }
}

export function generateSessionTitle(firstPrompt: string): string {
  const clean = firstPrompt.trim().replace(/[\r\n]+/g, ' ');
  if (!clean) return 'Nova Conversa';
  return clean.length > 32 ? clean.slice(0, 32) + '...' : clean;
}
