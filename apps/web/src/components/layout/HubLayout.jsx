import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { Bell, Search, Menu, X, MessageSquareText, LogOut, Sun, Moon, Sparkles } from 'lucide-react';
import AiPanel from './AiPanel';

const Logo = () => (
  <div className="flex items-center gap-2">
    <div className="w-8 h-8 rounded-lg bg-[image:var(--accent-gradient)] flex items-center justify-center text-white shadow-lg">
      <Sparkles className="w-5 h-5" />
    </div>
    <span className="font-bold text-xl tracking-tight hidden sm:block">
      Journey<span className="text-[var(--primary)]">Lens</span>
    </span>
  </div>
);

const HubLayout = () => {
  const { user, logout, setTheme } = useAuthStore();
  const navigate = useNavigate();
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 glass-panel border-x-0 border-t-0 border-b border-[var(--border-color)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            
            <div className="flex items-center gap-8">
              <Link to="/"><Logo /></Link>
              
              <nav className="hidden md:flex gap-6">
                <Link to="/" className="text-sm font-medium hover:text-[var(--primary)] transition-colors">Discover</Link>
                <Link to="/campaigns" className="text-sm font-medium hover:text-[var(--primary)] transition-colors">Build</Link>
                <Link to="/campaigns" className="text-sm font-medium hover:text-[var(--primary)] transition-colors">Manage</Link>
                {user?.role === 'platform_admin' && (
                  <Link to="/admin" className="text-sm font-medium text-orange-500 hover:text-orange-400 transition-colors">Admin Center</Link>
                )}
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center bg-[var(--bg-card)] rounded-full px-3 py-1.5 border border-[var(--border-color)] focus-within:ring-2 focus-within:ring-[var(--primary-light)]">
                <Search className="w-4 h-4 text-[var(--text-secondary)]" />
                <input 
                  type="text" 
                  placeholder="Search hub..." 
                  className="bg-transparent border-none text-sm ml-2 outline-none w-48 text-[var(--text-primary)]"
                />
              </div>

              <button className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-card-hover)] transition-colors">
                <Bell className="w-5 h-5" />
              </button>

              <div className="relative">
                <button 
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="w-9 h-9 rounded-full bg-[image:var(--accent-gradient)] text-white font-medium flex items-center justify-center shadow-md border-2 border-transparent hover:border-[var(--primary-light)] transition-all"
                >
                  {user?.name?.charAt(0) || 'U'}
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl glass-panel shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2 border-b border-[var(--border-color)]">
                      <p className="text-sm font-medium">{user?.name}</p>
                      <p className="text-xs text-[var(--text-secondary)] truncate">{user?.email}</p>
                    </div>
                    
                    <div className="px-2 py-2 flex justify-between border-b border-[var(--border-color)]">
                      <button onClick={() => setTheme('light')} className="p-1.5 rounded hover:bg-[var(--bg-card-hover)]" title="Light">
                        <Sun className="w-4 h-4" />
                      </button>
                      <button onClick={() => setTheme('light-glass')} className="p-1.5 rounded hover:bg-[var(--bg-card-hover)] text-xs font-medium" title="Glass">
                        Glass
                      </button>
                      <button onClick={() => setTheme('dark')} className="p-1.5 rounded hover:bg-[var(--bg-card-hover)]" title="Dark">
                        <Moon className="w-4 h-4" />
                      </button>
                    </div>

                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 flex items-center gap-2 transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                )}
              </div>

              <button 
                className="md:hidden p-2 text-[var(--text-secondary)]"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>

      {/* Floating AI Drawer Toggle */}
      <button 
        onClick={() => setIsAiOpen(!isAiOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[image:var(--accent-gradient)] text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-50"
      >
        <MessageSquareText className="w-6 h-6" />
      </button>

      {/* AI Panel Drawer */}
      <AiPanel isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
    </div>
  );
};

export default HubLayout;
