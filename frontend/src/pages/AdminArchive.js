import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, API } from '../App';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';

const AdminArchive = () => {
  const navigate = useNavigate();
  const [claimedItems, setClaimedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArchive();
  }, []);

  const fetchArchive = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/archive');
      setClaimedItems(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Session expired. Please login again.');
        navigate('/admin/login');
      } else {
        toast.error('Failed to fetch archive');
      }
    } finally {
      setLoading(false);
    }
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800" data-testid="archive-title">Claimed Items Archive</h1>
            <p className="text-gray-600 mt-1">Items claimed in the last year</p>
          </div>
          <Button
            onClick={() => navigate('/admin/dashboard')}
            variant="outline"
            className="h-12 px-6"
            data-testid="back-to-dashboard-button"
          >
            ← Back to Dashboard
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Loading archive...</p>
          </div>
        ) : claimedItems.length === 0 ? (
          <div className="glass-effect rounded-2xl p-12 text-center" data-testid="no-archived-items">
            <p className="text-2xl text-gray-600">No archived items</p>
          </div>
        ) : (
          <div className="glass-effect rounded-2xl p-6">
            <div className="overflow-x-auto">
              <table className="w-full" data-testid="archive-table">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Archive ID</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Report ID</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Claimed By</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">ID Number</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Claim Date</th>
                    <th className="text-left py-4 px-4 font-semibold text-gray-700">Proof</th>
                  </tr>
                </thead>
                <tbody>
                  {claimedItems.map((item) => (
                    <tr key={item.archive_id} className="border-b border-gray-100 hover:bg-gray-50" data-testid={`archive-row-${item.archive_id}`}>
                      <td className="py-4 px-4 text-sm">{item.archive_id.substring(0, 8)}</td>
                      <td className="py-4 px-4 text-sm">{item.report_id.substring(0, 8)}</td>
                      <td className="py-4 px-4 font-medium">{item.claimed_by}</td>
                      <td className="py-4 px-4 text-sm">{item.proof_id_number || 'N/A'}</td>
                      <td className="py-4 px-4 text-sm">{format(new Date(item.claim_date), 'MMM dd, yyyy')}</td>
                      <td className="py-4 px-4">
                        {item.proof_photo_ref ? (
                          <a
                            href={`${API}/images/${item.proof_photo_ref}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-pink-600 hover:underline text-sm"
                            data-testid={`proof-photo-link-${item.archive_id}`}
                          >
                            View Photo
                          </a>
                        ) : (
                          <span className="text-gray-400 text-sm">No photo</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminArchive;