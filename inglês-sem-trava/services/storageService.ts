import { ChatSession } from '../types';

const STORAGE_KEY = 'ingles_sem_trava_sessions_v1';

export const getSessions = (): ChatSession[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error("Failed to load sessions:", error);
    return [];
  }
};

export const saveSession = (session: ChatSession): ChatSession[] => {
  try {
    const sessions = getSessions();
    const index = sessions.findIndex(s => s.id === session.id);
    
    let newSessions;
    if (index >= 0) {
      // Update existing
      newSessions = [...sessions];
      newSessions[index] = session;
      // Move to top
      newSessions.splice(index, 1);
      newSessions.unshift(session);
    } else {
      // Add new to top
      newSessions = [session, ...sessions];
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(newSessions));
    return newSessions;
  } catch (error) {
    console.error("Failed to save session:", error);
    return [];
  }
};

export const deleteSession = (sessionId: string): ChatSession[] => {
  try {
    const sessions = getSessions().filter(s => s.id !== sessionId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return sessions;
  } catch (error) {
    console.error("Failed to delete session:", error);
    return [];
  }
};
