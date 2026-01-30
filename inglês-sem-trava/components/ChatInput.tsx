
import React, { useState, useRef, useEffect } from 'react';
import { SendIcon } from './icons/SendIcon';
import { MicrophoneIcon } from './icons/MicrophoneIcon';
import { BookIcon } from './icons/BookIcon';
import useSpeechRecognition from '../hooks/useSpeechRecognition';
import { getDictionaryDefinition } from '../services/geminiService';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const [showDictionary, setShowDictionary] = useState(false);
  const [dictQuery, setDictQuery] = useState('');
  const [definition, setDefinition] = useState<string | null>(null);
  const [isLoadingDef, setIsLoadingDef] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleTranscript = (transcript: string) => {
    setInput(transcript);
  };

  const { isListening, startListening, stopListening } = useSpeechRecognition(handleTranscript);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '40px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 120)}px`;
    }
  }, [input]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      if(isListening) stopListening();
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };
  
  const toggleListening = () => {
    if (isListening) stopListening();
    else startListening();
  };

  const handleDictionarySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dictQuery.trim()) return;
    setIsLoadingDef(true);
    setDefinition(null);
    try {
        const def = await getDictionaryDefinition(dictQuery);
        setDefinition(def);
    } catch (error) {
        setDefinition("Erro ao carregar tradução.");
    } finally {
        setIsLoadingDef(false);
    }
  };

  return (
    <div className="flex flex-col w-full">
      {showDictionary && (
          <div className="mx-2 mb-2 p-3 bg-white rounded-xl shadow-lg border border-gray-200 animate-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#00a884] uppercase tracking-tighter">Tradutor e Dicionário (PT ⇄ EN)</span>
                  <button onClick={() => setShowDictionary(false)} className="text-gray-400 hover:text-red-500">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
              </div>
              <form onSubmit={handleDictionarySearch} className="flex gap-2 mb-2">
                  <input 
                    type="text" 
                    value={dictQuery}
                    onChange={(e) => setDictQuery(e.target.value)}
                    placeholder="Como se diz... em Inglês?"
                    className="flex-1 px-3 py-1.5 text-sm border border-gray-200 rounded-full focus:outline-none focus:border-[#00a884]"
                    autoFocus
                  />
                  <button 
                    type="submit" 
                    disabled={isLoadingDef || !dictQuery.trim()}
                    className="bg-[#00a884] text-white p-2 rounded-full disabled:opacity-50"
                  >
                    {isLoadingDef ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>}
                  </button>
              </form>
              {definition && (
                  <div className="p-2 bg-gray-50 rounded-lg text-xs leading-relaxed text-gray-700 whitespace-pre-wrap max-h-40 overflow-y-auto border border-gray-100">
                      {definition}
                  </div>
              )}
          </div>
      )}

      <div className="flex items-end gap-2 p-2">
        <div className="flex-1 bg-white rounded-[24px] shadow-sm flex items-center px-3 py-1.5 min-h-[48px] border border-gray-200">
          <button
            type="button"
            onClick={() => setShowDictionary(!showDictionary)}
            className={`p-2 transition-colors ${showDictionary ? 'text-[#00a884]' : 'text-gray-500 hover:text-[#00a884]'}`}
            title="Dicionário Português-Inglês"
          >
            <BookIcon />
          </button>
          
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? 'Ouvindo...' : 'Mensagem'}
            className="flex-1 mx-2 py-1 text-[15px] focus:outline-none resize-none bg-transparent"
            disabled={isLoading || isListening}
            style={{ height: '40px' }}
          />
          
          <button className="p-2 text-gray-500 hover:text-gray-700 hidden sm:block">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
          </button>
        </div>

        <button
          onClick={input.trim() ? handleSubmit : toggleListening}
          className={`w-[48px] h-[48px] flex items-center justify-center rounded-full text-white transition-all shadow-md ${
            isListening ? 'bg-red-500 animate-pulse' : 'bg-[#00a884] hover:bg-[#068e71]'
          }`}
          disabled={isLoading}
        >
          {input.trim() ? <SendIcon /> : <MicrophoneIcon isRecording={isListening} />}
        </button>
      </div>
    </div>
  );
};

export default ChatInput;
