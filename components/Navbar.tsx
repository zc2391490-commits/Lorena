
import React from 'react';

const Navbar: React.FC = () => {
  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-[#D1D1CB] sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-center h-16 items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-[#7E8A97] rounded-xl flex items-center justify-center shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="text-center">
              <h1 className="text-xl font-bold text-[#4A4E54] tracking-tight">VisionText AI</h1>
              <p className="text-[10px] text-[#9A9A90] font-medium uppercase tracking-widest">Minimalist OCR Solution</p>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
