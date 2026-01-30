
import React, { useState, useRef, useEffect } from 'react';
import { Message, Sender, ChatSession } from './types';
import { getChatResponse, getTextToSpeech, ensureAudioContextReady, initChat } from './services/geminiService';
import { getSessions, saveSession, deleteSession } from './services/storageService';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import TypingIndicator from './components/TypingIndicator';

const INITIAL_MESSAGE: Message = {
  id: Date.now(),
  text: "Hi! I'm your English teacher. 🇺🇸\n\nHow can I help you today? You can choose a topic or just start talking!",
  sender: Sender.BOT,
};

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadedSessions = getSessions();
    setSessions(loadedSessions);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  const createNewSessionId = () => Date.now().toString();

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim()) return;

    await ensureAudioContextReady();

    const userMessage: Message = {
      id: Date.now(),
      text: userInput,
      sender: Sender.USER,
    };
    
    const updatedMessagesWithUser = [...messages, userMessage];
    setMessages(updatedMessagesWithUser);

    setIsLoading(true);

    try {
      const botResponseText = await getChatResponse(userInput);
      const audioPreloadPromise = getTextToSpeech(botResponseText);

      const botMessage: Message = {
        id: Date.now() + 1,
        text: botResponseText,
        sender: Sender.BOT,
        audioPromise: audioPreloadPromise,
      };
      
      const finalMessages = [...updatedMessagesWithUser, botMessage];
      setMessages(finalMessages);
      
      // Save session
      let sessionId = currentSessionId || createNewSessionId();
      if (!currentSessionId) setCurrentSessionId(sessionId);
      
      const title = finalMessages.find(m => m.sender === Sender.USER)?.text.slice(0, 25) || "New Lesson";
      
      const sessionToSave: ChatSession = {
        id: sessionId,
        title: title + (title.length > 25 ? "..." : ""),
        createdAt: Date.now(),
        messages: finalMessages,
      };
      setSessions(saveSession(sessionToSave));

    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        text: "I'm sorry, I lost connection. Can you say that again?",
        sender: Sender.BOT,
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTopicSelect = (topic: string, isStory: boolean = false) => {
    initChat(topic, isStory);
    
    setIsLoading(true);
    setMessages([]); // Clear to show loading or just transition
    
    const initialPrompt = isStory ? "Tell me an A2 level story and then ask me questions." : `Let's practice the topic: ${topic}. Please start the conversation.`;
    
    // We trigger the message automatically for topics
    handleSendMessage(initialPrompt);
    closeSidebar();
  };

  const handleNewChat = () => {
    initChat();
    setMessages([INITIAL_MESSAGE]);
    setCurrentSessionId(null);
    closeSidebar();
  };

  const handleSelectSession = (session: ChatSession) => {
    setMessages(session.messages);
    setCurrentSessionId(session.id);
    closeSidebar();
  };

  return (
    <div className="flex h-screen bg-[#efe7de] font-sans overflow-hidden">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={closeSidebar}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={(e, id) => {
            e.stopPropagation();
            setSessions(deleteSession(id));
            if(currentSessionId === id) handleNewChat();
        }}
        onTopicSelect={handleTopicSelect}
      />
      
      <div className="flex-1 flex flex-col h-full w-full relative">
        <Header onMenuClick={toggleSidebar} />
        
        <main 
            className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth" 
            style={{ 
                backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', 
                backgroundSize: '400px',
                backgroundColor: '#e5ddd5'
            }}
        >
          <div className="max-w-xl mx-auto flex flex-col">
              <div className="self-center bg-[#d1e4f4] text-[#51616c] text-[11px] px-2 py-1 rounded shadow-sm mb-4 uppercase font-bold tracking-wide">
                Today
              </div>
              
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}

              {messages.length === 1 && !isLoading && (
                  <div className="flex flex-col gap-2 mt-4 animate-in fade-in slide-in-from-bottom-4">
                      <p className="text-center text-gray-500 text-xs font-medium mb-1">AÇÕES RÁPIDAS</p>
                      <button 
                        onClick={() => handleTopicSelect("Short Story Challenge", true)}
                        className="bg-white hover:bg-green-50 text-[#00a884] font-bold py-3 px-6 rounded-2xl shadow-sm border border-green-100 flex items-center justify-center gap-2 transition-all active:scale-95"
                      >
                        📖 Gerar História Curta (A2)
                      </button>
                      <div className="grid grid-cols-2 gap-2">
                          <button 
                            onClick={() => handleTopicSelect("A trip to New York")}
                            className="bg-white hover:bg-gray-50 text-gray-700 py-2 px-4 rounded-xl shadow-sm border border-gray-100 text-sm font-medium transition-all"
                          >
                            ✈️ Viagem a NY
                          </button>
                          <button 
                            onClick={() => handleTopicSelect("Job Interview")}
                            className="bg-white hover:bg-gray-50 text-gray-700 py-2 px-4 rounded-xl shadow-sm border border-gray-100 text-sm font-medium transition-all"
                          >
                            💼 Entrevista
                          </button>
                      </div>
                  </div>
              )}
              
              {isLoading && <TypingIndicator />}
              <div ref={chatEndRef} />
          </div>
        </main>

        <div className="bg-[#f0f0f0] p-2">
            <div className="max-w-xl mx-auto">
                <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;
