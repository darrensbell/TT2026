
// I have read the Governance File
import React from 'react';
import { Search } from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';

interface HeaderProps {
  centerContent?: React.ReactNode;
  rightActions?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ centerContent, rightActions }) => {
  return (
    <header className="h-20 shrink-0 z-40 px-8 flex items-center justify-between bg-transparent border-b border-white/5">
      <div className="flex items-center gap-12 flex-1">
        <Breadcrumbs />
        
        {centerContent ? centerContent : (
          <div className="relative w-full max-w-xs hidden xl:block">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/30" />
            <input 
              type="text" 
              placeholder="Search Global Data..." 
              className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:bg-white/10 focus:border-red-600/50 transition-all outline-none"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-8">
        {rightActions && (
          <div className="flex items-center gap-4">
            {rightActions}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
