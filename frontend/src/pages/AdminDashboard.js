import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, API } from '../App';
import Navbar from '../components/Navbar';
import ItemCard from '../components/ItemCard';
import ClaimModal from '../components/ClaimModal';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { BarChart3, Trash2 } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showClaimModal, setShowClaimModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [reportsRes, statsRes] = await Promise.all([
        api.get('/reports'),
        api.get('/admin/stats')
      ]);
      setReports(reportsRes.data.filter(r => r.status === 'Active'));
      setStats(statsRes.data);
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/admin/login');
      } else {
        toast.error('Failed to fetch data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (reportId) => {
    if (!window.confirm('Are you sure you want to remove this report?')) return;

    try {
      await api.delete(`/admin/reports/${reportId}`);
      toast.success('Report removed');
      fetchData();
    } catch (error) {
      toast.error('Failed to remove report');
    }
  };

  const handleClaimSuccess = () => {
    setShowClaimModal(false);
    setSelectedReport(null);
    fetchData();
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_name');
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <div className="min-h-screen">
      <Navbar isAdmin={true} onLogout={handleLogout} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800" data-testid="admin-dashboard-title">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage lost and found reports</p>
          </div>
          <Button
            onClick={() => navigate('/admin/archive')}
            variant="outline"
            className="h-12 px-6"
            data-testid="view-archive-button"
          >
            <BarChart3 className="mr-2" size={20} />
            View Archive
          </Button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            <div className="glass-effect rounded-xl p-6 text-center" data-testid="stat-total-reports">
              <div className="text-3xl font-bold text-gray-800">{stats.total_reports}</div>
              <div className="text-sm text-gray-600 mt-1">Total Reports</div>
            </div>
            <div className="glass-effect rounded-xl p-6 text-center" data-testid="stat-active-reports">
              <div className="text-3xl font-bold text-blue-600">{stats.active_reports}</div>
              <div className="text-sm text-gray-600 mt-1">Active</div>
            </div>
            <div className="glass-effect rounded-xl p-6 text-center" data-testid="stat-claimed-reports">
              <div className="text-3xl font-bold text-emerald-600">{stats.claimed_reports}</div>
              <div className="text-sm text-gray-600 mt-1">Claimed</div>
            </div>
            <div className="glass-effect rounded-xl p-6 text-center" data-testid="stat-lost-items-admin">
              <div className="text-3xl font-bold text-orange-500">{stats.lost_items}</div>
              <div className="text-sm text-gray-600 mt-1">Lost Items</div>
            </div>
            <div className="glass-effect rounded-xl p-6 text-center" data-testid="stat-found-items-admin">
              <div className="text-3xl font-bold text-pink-600">{stats.found_items}</div>
              <div className="text-sm text-gray-600 mt-1">Found Items</div>
            </div>
          </div>
        )}

        {/* Reports List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Loading reports...</p>
          </div>
        ) : reports.length === 0 ? (
          <div className="glass-effect rounded-2xl p-12 text-center" data-testid="no-active-reports">
            <p className="text-2xl text-gray-600">No active reports</p>
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Active Reports</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reports.map((report) => (
                <div key={report.report_id} className="relative">
                  <ItemCard report={report} apiUrl={API} />
                  <div className="flex gap-2 mt-2">
                    <Button
                      onClick={() => {
                        setSelectedReport(report);
                        setShowClaimModal(true);
                      }}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                      data-testid={`claim-button-${report.report_id}`}
                    >
                      Mark as Claimed
                    </Button>
                    <Button
                      onClick={() => handleRemove(report.report_id)}
                      variant="destructive"
                      className="px-4"
                      data-testid={`remove-button-${report.report_id}`}
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Claim Modal */}
      {showClaimModal && selectedReport && (
        <ClaimModal
          report={selectedReport}
          onClose={() => setShowClaimModal(false)}
          onSuccess={handleClaimSuccess}
        />
      )}
    </div>
  );
};

export default AdminDashboard;