import React from 'react';

export const Navbar: React.FC = () => {
  return (
    <nav className="border-b border-neutral-800 bg-background/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img src="/logo.svg" alt="Logo" className="h-10 w-auto" />
          <span className="font-heading font-bold text-2xl tracking-wide text-primary">DASHBOARD</span>
        </div>
        
        <div className="hidden md:flex items-center gap-6">
          <div className="text-xs font-mono text-neutral-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            LIVE SYSTEM
          </div>
        </div>
      </div>
    </nav>
  );
};
