
import React, { useState, useRef, useEffect } from 'react';
import { Message, Sender } from '../types';
import { getTextToSpeech, translateText, getAudioContext, getDictionaryDefinition } from '../services/geminiService';
import { PauseIcon } from './icons/PauseIcon';
import { SpeakerIcon } from './icons/SpeakerIcon';
import { TranslateIcon } from './icons/TranslateIcon';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [translation, setTranslation] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  
  // Word Translation State
  const [selectedWord, setSelectedWord] = useState<{ word: string, x: number, y: number } | null>(null);
  const [wordInfo, setWordInfo] = useState<string | null>(null);
  const [isLoadingWord, setIsLoadingWord] = useState(false);
  
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const stopMessageAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {}
      audioSourceRef.current = null;
      setIsPlaying(false);
    }
  };

  const playMessageAudio = async () => {
    if (isLoadingAudio) return;
    
    let bufferToPlay = audioBuffer;

    if (!bufferToPlay) {
      setIsLoadingAudio(true);
      try {
        bufferToPlay = message.audioPromise ? await message.audioPromise : await getTextToSpeech(message.text);
        if (bufferToPlay) {
            setAudioBuffer(bufferToPlay);
        }
      } catch (err) {
        console.error("Audio playback error:", err);
      } finally {
        setIsLoadingAudio(false);
      }
    }

    if (!bufferToPlay) return;

    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
        await ctx.resume();
    }

    stopMessageAudio();
    
    const source = ctx.createBufferSource();
    source.buffer = bufferToPlay;
    source.connect(ctx.destination);
    
    setIsPlaying(true);
    source.start(0);
    
    source.onended = () => {
      setIsPlaying(false);
      audioSourceRef.current = null;
    };
    audioSourceRef.current = source;
  };
  
  useEffect(() => {
    if (message.sender === Sender.BOT) {
        const timer = setTimeout(() => {
            playMessageAudio();
        }, 500);
        return () => clearTimeout(timer);
    }
  }, [message.id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setSelectedWord(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      stopMessageAudio();
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleTranslate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (translation) {
      setTranslation(null);
      return;
    }
    setIsTranslating(true);
    try {
      const translatedText = await translateText(message.text);
      setTranslation(translatedText);
    } catch (error) {
      setTranslation("Erro ao traduzir.");
    } finally {
      setIsTranslating(false);
    }
  };

  const handleWordClick = async (e: React.MouseEvent, word: string) => {
    if (isUser) return;
    
    e.stopPropagation();
    const cleanWord = word.replace(/[.,!?;:()"]/g, "").trim();
    if (!cleanWord) return;

    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setSelectedWord({ 
      word: cleanWord, 
      x: rect.left + rect.width / 2, 
      y: rect.top 
    });
    
    setIsLoadingWord(true);
    setWordInfo(null);
    try {
      const info = await getDictionaryDefinition(cleanWord);
      setWordInfo(info);
    } catch (err) {
      setWordInfo("Could not load translation.");
    } finally {
      setIsLoadingWord(false);
    }
  };

  const isUser = message.sender === Sender.USER;

  const renderMessageText = () => {
    if (isUser) return <p className="text-[14.5px] leading-[1.4] whitespace-pre-wrap">{message.text}</p>;
    
    const tokens = message.text.split(/(\s+)/);
    
    return (
      <p className="text-[14.5px] leading-[1.4] whitespace-pre-wrap">
        {tokens.map((token, i) => {
          if (/\s+/.test(token)) return token;
          return (
            <span 
              key={i} 
              onClick={(e) => handleWordClick(e, token)}
              className="cursor-pointer hover:bg-green-100 hover:text-green-800 transition-colors rounded px-0.5 border-b border-dotted border-gray-300 hover:border-green-500"
            >
              {token}
            </span>
          );
        })}
      </p>
    );
  };

  return (
    <div className={`flex w-full mb-2 animate-in fade-in slide-in-from-bottom-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {selectedWord && (
        <div 
          ref={popoverRef}
          className="fixed z-[100] bg-white border border-gray-200 rounded-xl shadow-2xl p-3 w-56 animate-in zoom-in-95 fade-in duration-200"
          style={{ 
            left: `${Math.min(window.innerWidth - 240, Math.max(20, selectedWord.x - 112))}px`, 
            top: `${selectedWord.y - 10}px`,
            transform: 'translateY(-100%)'
          }}
        >
          <div className="flex justify-between items-center mb-1 border-b pb-1">
            <span className="font-bold text-[#00a884] text-sm">{selectedWord.word}</span>
            <button onClick={() => setSelectedWord(null)} className="text-gray-400 hover:text-red-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
          {isLoadingWord ? (
            <div className="flex justify-center py-3">
              <div className="w-5 h-5 border-2 border-gray-100 border-t-[#00a884] rounded-full animate-spin" />
            </div>
          ) : (
            <div className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed">
              {wordInfo}
            </div>
          )}
          <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-gray-200 rotate-45"></div>
        </div>
      )}

      <div
        className={`relative max-w-[85%] px-2.5 py-1.5 rounded-lg shadow-[0_1px_0.5px_rgba(0,0,0,0.13)] ${
          isUser
            ? 'bg-[#dcf8c6] text-[#303030] rounded-tr-none ml-12'
            : 'bg-white text-[#303030] rounded-tl-none mr-12 border border-gray-100'
        }`}
      >
        <div className={`absolute top-0 w-3 h-3 ${
            isUser 
            ? 'right-[-8px] text-[#dcf8c6]' 
            : 'left-[-8px] text-white'
        }`}>
            <svg viewBox="0 0 8 13" width="8" height="13">
                <path fill="currentColor" d={isUser ? "M1.533 3.568 8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z" : "M6.467 3.568 0 12.193V1h5.188c1.77 0 2.338 1.156 1.279 2.568z"}></path>
            </svg>
        </div>

        <div className="flex flex-col min-w-[80px]">
            {renderMessageText()}
            
            {translation && (
                <div className="mt-2 pt-2 border-t border-black/5 animate-in fade-in">
                    <p className="text-[13px] italic text-gray-500 leading-tight">🇧🇷 {translation}</p>
                </div>
            )}
            
            <div className="flex items-center justify-between mt-1 gap-3 h-6">
                <div className="flex items-center gap-2">
                    <button 
                        onClick={(e) => { e.stopPropagation(); isPlaying ? stopMessageAudio() : playMessageAudio(); }} 
                        className={`p-1 rounded-full transition-all ${isPlaying ? (isUser ? 'bg-black/5 text-blue-600' : 'bg-blue-50 text-blue-500') : 'text-gray-400 hover:bg-black/5'}`}
                        disabled={isLoadingAudio}
                    >
                        {isLoadingAudio ? <div className="w-4 h-4 border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin" /> : isPlaying ? <PauseIcon /> : <SpeakerIcon />}
                    </button>
                    
                    <button 
                        onClick={handleTranslate} 
                        className={`p-1 rounded-full transition-all ${translation ? (isUser ? 'bg-black/10 text-[#00a884]' : 'bg-green-50 text-[#00a884]') : 'text-gray-400 hover:bg-black/5'}`}
                        title="Traduzir parágrafo completo"
                        disabled={isTranslating}
                    >
                        {isTranslating ? <div className="w-4 h-4 border-2 border-gray-200 border-t-gray-500 rounded-full animate-spin" /> : <TranslateIcon />}
                    </button>
                </div>
                
                <div className="flex items-center gap-1 self-end pb-0.5">
                    <span className="text-[10px] text-gray-400 uppercase font-medium">
                        {new Date(message.id).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {isUser && (
                        <span className="text-[#53bdeb]">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="11" viewBox="0 0 16 11" fill="currentColor"><path d="M15 2.1l-8 8-4-4 .7-.7 3.3 3.3L14.3 1.4l.7.7zm-4.7 0L9.6 1.4 5.2 5.8l-.3-.3-.7.7.3.3-1.4 1.4.7.7L5.2 7.2l4.4-4.4-.7-.7z"/></svg>
                        </span>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
