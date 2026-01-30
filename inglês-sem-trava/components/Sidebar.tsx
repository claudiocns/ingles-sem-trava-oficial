
import React from 'react';
import { ChatSession } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { BookIcon } from './icons/BookIcon';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (session: ChatSession) => void;
  onNewChat: () => void;
  onDeleteSession: (e: React.MouseEvent, sessionId: string) => void;
  onTopicSelect: (topic: string, isStory?: boolean) => void;
}

const TOPICS = [
  { id: 'stories', name: 'Histórias Curtas (A2) 📖', prompt: 'Tell me an A2 level story', isStory: true },
  { id: 'airport', name: 'No Aeroporto ✈️', prompt: 'At the airport checking in' },
  { id: 'job', name: 'Entrevista de Emprego 💼', prompt: 'Job Interview for a manager position' },
  { id: 'restaurant', name: 'No Restaurante 🍔', prompt: 'Ordering food at a busy restaurant' },
  { id: 'shopping', name: 'Fazendo Compras 🛍️', prompt: 'Shopping for clothes in London' },
];

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onTopicSelect
}) => {
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 md:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-30 w-72 bg-[#f0f2f5] dark:bg-gray-900 border-r border-gray-300 dark:border-gray-700 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } md:flex flex-col h-full`}
      >
        <div className="p-4 bg-[#f0f2f5] border-b border-gray-300">
            <div className="flex items-center gap-3 mb-4">
                <img src="https://picsum.photos/seed/user123/40/40" className="w-10 h-10 rounded-full" alt="User" />
                <div className="flex-1">
                    <h2 className="font-bold text-gray-800">Meu Perfil</h2>
                    <p className="text-xs text-gray-500">Praticando Inglês (A2)</p>
                </div>
            </div>
            <button
                onClick={onNewChat}
                className="w-full flex items-center justify-center gap-2 bg-[#25d366] hover:bg-[#128C7E] text-white py-2.5 px-4 rounded-full transition-all font-bold shadow-sm"
            >
                <PlusIcon />
                <span>Nova Conversa</span>
            </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Topics Section */}
          <div className="p-4 pb-2">
            <h3 className="text-[13px] font-bold text-[#00a884] uppercase tracking-wider mb-2">Tópicos de Estudo</h3>
            <div className="space-y-1">
                {TOPICS.map(topic => (
                    <button 
                        key={topic.id}
                        onClick={() => onTopicSelect(topic.prompt, topic.isStory)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${topic.isStory ? 'bg-green-50 text-green-700 border border-green-100 font-medium' : 'text-gray-700 hover:bg-gray-200'}`}
                    >
                        <BookIcon />
                        {topic.name}
                    </button>
                ))}
            </div>
          </div>

          {/* History Section */}
          <div className="p-4 pt-2">
            <h3 className="text-[13px] font-bold text-gray-500 uppercase tracking-wider mb-2">Histórico</h3>
            <div className="space-y-1">
            {sessions.length === 0 ? (
                <div className="text-center text-gray-400 py-4 text-xs italic">
                Nenhuma conversa salva.
                </div>
            ) : (
                sessions.map((session) => (
                <div
                    key={session.id}
                    className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${
                    currentSessionId === session.id
                        ? 'bg-[#e9edef] text-gray-900'
                        : 'hover:bg-[#f5f6f6] text-gray-600'
                    }`}
                    onClick={() => onSelectSession(session)}
                >
                    <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium">{session.title}</p>
                        <p className="text-[11px] opacity-60">
                            {new Date(session.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                    <button
                        onClick={(e) => onDeleteSession(e, session.id)}
                        className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-red-500 transition-all"
                    >
                    <TrashIcon />
                    </button>
                </div>
                ))
            )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
