import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, API } from '../App';
import Navbar from '../components/Navbar';
import ItemCard from '../components/ItemCard';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Search, Filter } from 'lucide-react';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [reportType, setReportType] = useState('');
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchLocations();
    handleSearch();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await api.get('/locations');
      setLocations(response.data.locations);
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchText) params.search_text = searchText;
      if (category) params.category = category;
      if (location) params.location = location;
      if (reportType) params.report_type = reportType;

      const response = await api.post('/reports/search', params);
      setReports(response.data);
    } catch (error) {
      console.error('Error searching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchText('');
    setCategory('');
    setLocation('');
    setReportType('');
    setTimeout(() => handleSearch(), 100);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="glass-effect rounded-2xl p-6 mb-8 shadow-lg">
          <h1 className="text-3xl font-bold mb-6 text-gray-800" data-testid="search-results-title">Search Items</h1>
          
          {/* Search Bar */}
          <div className="flex gap-2 mb-4">
            <Input
              type="text"
              placeholder="Search by item, category, or ticket number..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 h-12"
              data-testid="search-input"
            />
            <Button onClick={handleSearch} className="h-12 px-6 btn-primary text-white" data-testid="search-button">
              <Search size={20} />
            </Button>
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant="outline"
              className="h-12 px-6"
              data-testid="filter-toggle-button"
            >
              <Filter size={20} className="mr-2" />
              Filters
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200" data-testid="filters-section">
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger className="h-12" data-testid="type-filter">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Lost">Lost</SelectItem>
                  <SelectItem value="Found">Found</SelectItem>
                </SelectContent>
              </Select>

              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-12" data-testid="category-filter">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={location} onValueChange={setLocation}>
                <SelectTrigger className="h-12" data-testid="location-filter">
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Locations</SelectItem>
                  {locations.map((loc) => (
                    <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button onClick={clearFilters} variant="outline" className="h-12" data-testid="clear-filters-button">
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Loading results...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="glass-effect rounded-2xl p-12 text-center" data-testid="no-results">
            <p className="text-2xl text-gray-600">No items found</p>
            <p className="text-gray-500 mt-2">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div>
            <p className="text-gray-600 mb-4" data-testid="results-count">
              Found <span className="font-bold text-pink-600">{reports.length}</span> items
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reports.map((report) => (
                <ItemCard key={report.report_id} report={report} apiUrl={API} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;