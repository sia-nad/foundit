import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../App';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Search, Plus, TrendingUp } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchRecentItems();
  }, []);

  const fetchRecentItems = async () => {
    try {
      const response = await api.get('/reports?status=Active');
      const reports = response.data;
      setStats({
        totalActive: reports.length,
        lost: reports.filter(r => r.report_type === 'Lost').length,
        found: reports.filter(r => r.report_type === 'Found').length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = () => {
    navigate(`/results?search=${searchText}`);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <div className="hero-gradient py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6" data-testid="hero-title">
            Lost Something? Found Something?
          </h1>
          <p className="text-lg sm:text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Campus Lost & Found made simple. Report, search, and reunite with your belongings!
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="flex gap-2">
              <Input
                type="text"
                placeholder="Search by item, category, or ticket number..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="flex-1 h-14 text-lg glass-effect border-white/30"
                data-testid="home-search-input"
              />
              <Button
                onClick={handleSearch}
                className="h-14 px-8 bg-white text-pink-600 hover:bg-white/90 font-semibold"
                data-testid="home-search-button"
              >
                <Search className="mr-2" size={20} />
                Search
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => navigate('/report?type=lost')}
              size="lg"
              className="h-14 px-8 bg-white text-pink-600 hover:bg-white/90 font-semibold text-base"
              data-testid="report-lost-button"
            >
              <Plus size={20} className="mr-2" />
              Report Lost Item
            </Button>
            <Button
              onClick={() => navigate('/report?type=found')}
              size="lg"
              className="h-14 px-8 bg-emerald-500 text-white hover:bg-emerald-600 font-semibold text-base"
              data-testid="report-found-button"
            >
              <Plus size={20} className="mr-2" />
              Report Found Item
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      {stats && (
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-effect rounded-2xl p-8 text-center card-hover" data-testid="stat-total-active">
              <div className="text-5xl font-bold text-pink-600 mb-2">{stats.totalActive}</div>
              <div className="text-gray-700 font-medium">Active Items</div>
            </div>
            <div className="glass-effect rounded-2xl p-8 text-center card-hover" data-testid="stat-lost-items">
              <div className="text-5xl font-bold text-orange-500 mb-2">{stats.lost}</div>
              <div className="text-gray-700 font-medium">Lost Items</div>
            </div>
            <div className="glass-effect rounded-2xl p-8 text-center card-hover" data-testid="stat-found-items">
              <div className="text-5xl font-bold text-emerald-500 mb-2">{stats.found}</div>
              <div className="text-gray-700 font-medium">Found Items</div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Links */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-effect rounded-2xl p-8 card-hover">
            <div className="w-16 h-16 rounded-full bg-pink-100 flex items-center justify-center mb-4 mx-auto">
              <span className="text-3xl">📝</span>
            </div>
            <h3 className="text-xl font-bold text-center mb-3 text-gray-800">Report Item</h3>
            <p className="text-gray-600 text-center">Submit details about your lost or found item with a photo</p>
          </div>
          <div className="glass-effect rounded-2xl p-8 card-hover">
            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4 mx-auto">
              <span className="text-3xl">🔍</span>
            </div>
            <h3 className="text-xl font-bold text-center mb-3 text-gray-800">Search & Match</h3>
            <p className="text-gray-600 text-center">Browse through active reports and find your item</p>
          </div>
          <div className="glass-effect rounded-2xl p-8 card-hover">
            <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center mb-4 mx-auto">
              <span className="text-3xl">🤝</span>
            </div>
            <h3 className="text-xl font-bold text-center mb-3 text-gray-800">Claim Item</h3>
            <p className="text-gray-600 text-center">Verify ownership with admin and get your item back</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="glass-effect border-t border-gray-200 mt-16 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-600">
          <p> FoundIt - Campus Lost & Found Platform</p>
          <p className="mt-2 text-sm"></p>
        </div>
      </footer>
    </div>
  );
};

export default Home;