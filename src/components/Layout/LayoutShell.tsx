// I have read the Governance File
import React from 'react';
import Sidebar from './Sidebar';

const LayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-transparent font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col h-full min-w-0 relative z-0">
        <div className="flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};

export default LayoutShell;