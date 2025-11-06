import React from 'react';
import { LogoutIcon } from './icons/Icons';

interface HeaderProps {
  title: string;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ title, onLogout }) => {
  return (
    <header className="bg-white p-4 flex justify-between items-center h-16 flex-shrink-0 shadow-lg border-b border-medium">
      <h2 className="text-3xl font-bold text-primary">{title}</h2>
      <div className="flex items-center">
        <span className="mr-4 text-light">Welcome, Admin</span>
        <button
          onClick={onLogout}
          className="flex items-center px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors duration-200 font-semibold"
        >
          <LogoutIcon className="w-5 h-5 mr-2" />
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;