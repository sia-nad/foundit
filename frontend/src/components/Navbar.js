import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './ui/button';
import { Home, Search, FileText, LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = ({ isAdmin = false, onLogout }) => {
  const navigate = useNavigate();
  const adminName = localStorage.getItem('admin_name');

  return (
    <nav className="glass-effect border-b border-white/30 sticky top-0 z-50 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div
            onClick={() => navigate('/')}
            className="flex items-center gap-2 cursor-pointer"
            data-testid="navbar-logo"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-orange-400 flex items-center justify-center">
              <span className="text-white font-bold text-xl">F</span>
            </div>
            <span className="text-2xl font-bold text-gray-800">FoundIt</span>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-2">
            {isAdmin ? (
              <>
                <span className="text-gray-700 font-medium mr-4">Hi, {adminName}!</span>
                <Button
                  onClick={() => navigate('/admin/dashboard')}
                  variant="ghost"
                  className="h-10"
                  data-testid="nav-dashboard"
                >
                  <LayoutDashboard size={18} className="mr-2" />
                  Dashboard
                </Button>
                <Button
                  onClick={onLogout}
                  variant="ghost"
                  className="h-10 text-red-600 hover:text-red-700"
                  data-testid="nav-logout"
                >
                  <LogOut size={18} className="mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => navigate('/')}
                  variant="ghost"
                  className="h-10"
                  data-testid="nav-home"
                >
                  <Home size={18} className="mr-2" />
                  Home
                </Button>
                <Button
                  onClick={() => navigate('/results')}
                  variant="ghost"
                  className="h-10"
                  data-testid="nav-search"
                >
                  <Search size={18} className="mr-2" />
                  Search
                </Button>
                <Button
                  onClick={() => navigate('/report')}
                  className="h-10 btn-primary text-white"
                  data-testid="nav-report"
                >
                  <FileText size={18} className="mr-2" />
                  Report Item
                </Button>
                <Button
                  onClick={() => navigate('/admin/login')}
                  variant="outline"
                  className="h-10"
                  data-testid="nav-admin"
                >
                  Admin
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;