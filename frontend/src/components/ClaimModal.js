import React, { useState } from 'react';
import { api } from '../App';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { toast } from 'sonner';
import { X, Loader2, Upload } from 'lucide-react';

const ClaimModal = ({ report, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    claimed_by: '',
    proof_id_number: ''
  });
  const [proofPhoto, setProofPhoto] = useState(null);
  const [proofPhotoPreview, setProofPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 200 * 1024 * 1024) {
        toast.error('Image file too large. Max 200MB.');
        return;
      }
      setProofPhoto(file);
      setProofPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.claimed_by) {
      toast.error('Please enter claimant name');
      return;
    }

    setLoading(true);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('claimed_by', formData.claimed_by);
      if (formData.proof_id_number) {
        formDataToSend.append('proof_id_number', formData.proof_id_number);
      }
      if (proofPhoto) {
        formDataToSend.append('proof_photo', proofPhoto);
      }

      await api.post(`/admin/reports/${report.report_id}/claim`, formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Item marked as claimed and archived!');
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to claim item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" data-testid="claim-modal">
      <div className="glass-effect rounded-2xl p-8 w-full max-w-md shadow-2xl relative">
        <Button
          onClick={onClose}
          variant="ghost"
          className="absolute top-4 right-4"
          data-testid="close-claim-modal"
        >
          <X size={24} />
        </Button>

        <h2 className="text-2xl font-bold mb-2 text-gray-800">Mark Item as Claimed</h2>
        <p className="text-gray-600 mb-6">Ticket: {report.ticket_number}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="claimed_by" className="font-semibold">Claimed By (Name) *</Label>
            <Input
              id="claimed_by"
              type="text"
              placeholder="Enter claimant's full name"
              value={formData.claimed_by}
              onChange={(e) => setFormData({ ...formData, claimed_by: e.target.value })}
              className="h-12 mt-2"
              required
              data-testid="claimed-by-input"
            />
          </div>

          <div>
            <Label htmlFor="proof_id_number" className="font-semibold">ID Number (Optional)</Label>
            <Input
              id="proof_id_number"
              type="text"
              placeholder="Student/Staff ID number"
              value={formData.proof_id_number}
              onChange={(e) => setFormData({ ...formData, proof_id_number: e.target.value })}
              className="h-12 mt-2"
              data-testid="proof-id-input"
            />
          </div>

          <div>
            <Label className="font-semibold">Proof Photo (Optional)</Label>
            <div className="mt-2">
              <label htmlFor="proof_photo" className="cursor-pointer">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-pink-400 transition-colors">
                  {proofPhotoPreview ? (
                    <img src={proofPhotoPreview} alt="Proof" className="max-h-40 mx-auto rounded" />
                  ) : (
                    <div>
                      <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                      <p className="text-sm text-gray-600">Upload proof photo</p>
                    </div>
                  )}
                </div>
                <input
                  id="proof_photo"
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handlePhotoChange}
                  className="hidden"
                  data-testid="proof-photo-input"
                />
              </label>
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 text-lg font-semibold bg-emerald-500 hover:bg-emerald-600 text-white"
            data-testid="submit-claim-button"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 animate-spin" size={20} />
                Processing...
              </>
            ) : (
              'Mark as Claimed'
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ClaimModal;