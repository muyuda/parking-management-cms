import React, { useState, useCallback } from 'react';
import Login from './pages/Login';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import ParkingManagement from './pages/ParkingManagement';
import MemberManagement from './pages/MemberManagement';
import CardManagement from './pages/CardManagement';
import UserManagement from './pages/UserManagement';
import RoleManagement from './pages/RoleManagement';
import SetupFee from './pages/SetupFee';
import MembershipFeeSetup from './pages/MembershipFeeSetup';
import LiveConsole from './pages/LiveConsole';
import { FuturisticCircleBgIcon } from './components/icons/Icons';

export type Page = 'dashboard' | 'liveConsole' | 'parking' | 'members' | 'cards' | 'users' | 'roles' | 'feeSetup' | 'membershipFeeSetup';

const pageTitles: Record<Page, string> = {
  dashboard: 'Dashboard',
  liveConsole: 'Live Operations Console',
  parking: 'Parking Activity Recaps',
  members: 'Membership Recaps',
  cards: 'Cards Recaps',
  users: 'User Management',
  roles: 'Role Management',
  feeSetup: 'Parking Fee Setup',
  membershipFeeSetup: 'Membership Fee Setup',
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const handleLogin = useCallback(() => {
    setIsAuthenticated(true);
  }, []);

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false);
    setCurrentPage('dashboard');
  }, []);
  
  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed(prev => !prev);
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'liveConsole':
        return <LiveConsole />;
      case 'parking':
        return <ParkingManagement />;
      case 'members':
        return <MemberManagement />;
      case 'cards':
        return <CardManagement />;
      case 'users':
        return <UserManagement />;
      case 'roles':
        return <RoleManagement />;
      case 'feeSetup':
        return <SetupFee />;
      case 'membershipFeeSetup':
        return <MembershipFeeSetup />;
      default:
        return <Dashboard />;
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-blue-50 text-primary">
      <Sidebar 
        currentPage={currentPage} 
        setCurrentPage={setCurrentPage} 
        isCollapsed={isSidebarCollapsed}
        onToggle={toggleSidebar}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={pageTitles[currentPage]} onLogout={handleLogout} />
        <main className="relative flex-1 overflow-x-hidden overflow-y-auto bg-gradient-to-br from-indigo-100 via-background to-violet-100 p-4 md:p-8">
          <FuturisticCircleBgIcon className="absolute top-0 left-0 w-full h-full opacity-40 z-0" />
          <div className="relative z-10 h-full">
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;