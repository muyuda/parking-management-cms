import React, { useState } from 'react';
import type { Page } from '../App';
import { DashboardIcon, CarIcon, UsersIcon, CardIcon, UserGroupIcon, ShieldCheckIcon, DollarIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon, MasterDataIcon, ChevronDownIcon, CameraIcon } from './icons/Icons';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isCollapsed: boolean;
  onToggle: () => void;
}

// Types for navigation items
interface NavItem {
  page: Page;
  label: string;
  icon: React.ReactNode;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  subItems: NavItem[];
}

type NavLink = NavItem | NavGroup;

// Type guard to check if an item is a group
function isNavGroup(item: NavLink): item is NavGroup {
  return 'subItems' in item;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isCollapsed, onToggle }) => {
  const navItems: NavLink[] = [
    { page: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { page: 'liveConsole', label: 'Live Console', icon: <CameraIcon /> },
    { page: 'parking', label: 'Parking Activity', icon: <CarIcon /> },
    { page: 'members', label: 'Members', icon: <UserGroupIcon /> },
    { page: 'cards', label: 'Cards', icon: <CardIcon /> },
    {
      id: 'master',
      label: 'Master',
      icon: <MasterDataIcon />,
      subItems: [
        { page: 'feeSetup', label: 'Parking Fee Setup', icon: <DollarIcon /> },
        { page: 'membershipFeeSetup', label: 'Membership Fee Setup', icon: <DollarIcon /> },
      ]
    },
    {
      id: 'account',
      label: 'Accounts',
      icon: <UsersIcon />,
      subItems: [
        { page: 'users', label: 'Users', icon: <UsersIcon /> },
        { page: 'roles', label: 'Roles', icon: <ShieldCheckIcon /> },
      ]
    },
  ];

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => {
    const activeGroup = navItems.find(item => 
      isNavGroup(item) && item.subItems.some(sub => sub.page === currentPage)
    );
    return activeGroup && isNavGroup(activeGroup) ? { [activeGroup.id]: true } : {};
  });

  const handleMenuToggle = (id: string) => {
    setOpenMenus(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className={`bg-white flex-shrink-0 p-4 flex flex-col border-r border-medium shadow-lg transition-all duration-300 ${isCollapsed ? 'w-20 items-center' : 'w-64'}`}>
      <div className={`flex items-center justify-center h-16 mb-4 ${!isCollapsed ? 'bg-primary -mx-4 -mt-4 self-stretch' : ''}`}>
        <div className={isCollapsed ? "w-10 h-10 overflow-hidden rounded-md" : ""}>
          <img
            src="https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,fit=crop,q=95/AGBpa6LLRbTkkRaX/firdaus-hospital---main-logo-2.1-AoPv4qKbr5SoqayN.png"
            alt={isCollapsed ? "Small Logo" : "Logo"}
            className={isCollapsed ? "h-full w-auto max-w-none transform -translate-x-2" : "h-12 w-auto"}
          />
        </div>
      </div>

      <nav className="flex-1">
        <ul>
          {navItems.map((item) => {
            if (isNavGroup(item)) {
              const isGroupActive = item.subItems.some(sub => sub.page === currentPage);
              const isOpen = !!openMenus[item.id];
              return (
                <li key={item.id} className="mb-2 relative group">
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); if (!isCollapsed) handleMenuToggle(item.id); }}
                    title={isCollapsed ? item.label : undefined}
                    className={`flex items-center justify-between p-3 rounded-lg transition-colors duration-200 ${
                      isGroupActive ? 'bg-slate-100 text-primary font-semibold' : 'text-light hover:bg-slate-100 hover:text-primary'
                    } ${isCollapsed ? 'justify-center' : ''}`}
                  >
                    <div className="flex items-center">
                      <span className="w-6 h-6 flex-shrink-0">{item.icon}</span>
                      <span className={`ml-3 whitespace-nowrap overflow-hidden ${isCollapsed ? 'hidden' : 'block'}`}>{item.label}</span>
                    </div>
                    {!isCollapsed && <span className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}><ChevronDownIcon /></span>}
                  </a>

                  {/* Fly-out menu for collapsed state */}
                  {isCollapsed && (
                    <div className="absolute left-full top-0 ml-2 w-56 bg-white shadow-lg rounded-lg p-2 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 z-50 border border-medium">
                       <div className="font-bold text-primary p-2 text-sm border-b border-medium mb-2">{item.label}</div>
                       <ul className="space-y-1">
                        {item.subItems.map(subItem => (
                          <li key={subItem.page}>
                            <a
                              href="#"
                              onClick={(e) => { e.preventDefault(); setCurrentPage(subItem.page); }}
                              className={`flex items-center p-2 rounded-md transition-colors duration-200 text-sm ${
                                currentPage === subItem.page ? 'bg-accent text-white shadow-sm' : 'text-light hover:bg-slate-100 hover:text-primary'
                              }`}
                            >
                              <span className="w-5 h-5 flex-shrink-0 mr-2">{subItem.icon}</span>
                              <span>{subItem.label}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Accordion menu for expanded state */}
                  {!isCollapsed && isOpen && (
                    <ul className="pl-8 mb-2 space-y-1 animate-fade-in-down">
                      {item.subItems.map(subItem => (
                        <li key={subItem.page}>
                          <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); setCurrentPage(subItem.page); }}
                            className={`flex items-center p-2 rounded-lg transition-colors duration-200 text-sm ${
                              currentPage === subItem.page ? 'bg-accent text-white shadow-md' : 'text-light hover:bg-slate-100 hover:text-primary'
                            }`}
                          >
                            <span className="w-5 h-5 flex-shrink-0 mr-2">{subItem.icon}</span>
                            <span>{subItem.label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            }
            // else, for NavItem
            return (
              <li key={item.page} className="mb-2">
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); setCurrentPage(item.page); }}
                  title={isCollapsed ? item.label : undefined}
                  className={`flex items-center p-3 rounded-lg transition-colors duration-200 ${
                    currentPage === item.page ? 'bg-accent text-white shadow-md' : 'text-light hover:bg-slate-100 hover:text-primary'
                  } ${isCollapsed ? 'justify-center' : ''}`}
                >
                  <span className="w-6 h-6 flex-shrink-0">{item.icon}</span>
                  <span className={`ml-3 whitespace-nowrap overflow-hidden ${isCollapsed ? 'hidden' : 'block'}`}>{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto pt-4 border-t border-medium">
         <button onClick={onToggle} className="w-full flex items-center justify-center p-3 rounded-lg text-light hover:bg-slate-100 hover:text-primary transition-colors duration-200">
            {isCollapsed ? <ChevronDoubleRightIcon className="w-6 h-6" /> : <ChevronDoubleLeftIcon className="w-6 h-6" />}
            <span className="sr-only">{isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}</span>
        </button>
      </div>
      <div className={`text-center text-xs text-light transition-opacity ${isCollapsed ? 'opacity-0 h-0' : 'opacity-100 mt-4'}`}>
        <p>© 2025 Firdaus Hospital Parking Management System</p>
      </div>
    </aside>
  );
};

export default Sidebar;