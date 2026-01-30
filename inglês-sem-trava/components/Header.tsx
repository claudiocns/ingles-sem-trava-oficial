
import React from 'react';
import { MenuIcon } from './icons/MenuIcon';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  return (
    <header className="flex items-center justify-between px-4 py-2 bg-[#075E54] text-white shadow-md z-10 relative h-[60px]">
      <div className="flex items-center">
        <button 
            onClick={onMenuClick}
            className="mr-2 p-2 hover:bg-white/10 rounded-full md:hidden transition-colors"
        >
            <MenuIcon />
        </button>
        <div className="relative cursor-pointer">
            <img src="https://picsum.photos/seed/language_tutor/100/100" alt="Tutor" className="w-10 h-10 rounded-full border border-white/20" />
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25d366] border-2 border-[#075E54] rounded-full"></div>
        </div>
        <div className="ml-3">
            <h1 className="text-[16px] font-bold leading-tight">Inglês Sem Trava 🇬🇧</h1>
            <p className="text-[12px] text-green-200/80">visto por último hoje às {new Date().getHours()}:{new Date().getMinutes()}</p>
        </div>
      </div>
      
      <div className="flex items-center gap-4 opacity-80">
        <button className="hover:bg-white/10 p-2 rounded-full hidden sm:block">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
        </button>
        <button className="hover:bg-white/10 p-2 rounded-full hidden sm:block">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
        </button>
        <button className="hover:bg-white/10 p-2 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
        </button>
      </div>
    </header>
  );
};

export default Header;
