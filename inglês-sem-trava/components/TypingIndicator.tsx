
import React from 'react';

const TypingIndicator: React.FC = () => (
  <div className="flex items-center space-x-2 justify-start">
     <div className="w-8 h-8 rounded-full bg-gray-300 flex-shrink-0">
        <img src="https://picsum.photos/seed/language_tutor/40/40" alt="Tutor Avatar" className="w-8 h-8 rounded-full" />
      </div>
    <div className="bg-white dark:bg-gray-700 px-4 py-3 rounded-2xl rounded-bl-lg inline-flex items-center space-x-1.5">
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
    </div>
  </div>
);

export default TypingIndicator;
