import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../App';
import Navbar from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Calendar } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import { toast } from 'sonner';
import { CalendarIcon, Upload, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

const ReportPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [reportType, setReportType] = useState(searchParams.get('type') === 'found' ? 'Found' : 'Lost');
  const [formData, setFormData] = useState({
    item_category: '',
    item_description: '',
    location: '',
    date_reported: '',
    user_email: ''
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [date, setDate] = useState(null);

  useEffect(() => {
    fetchCategories();
    fetchLocations();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories');
      console.log(response.data);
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

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 200 * 1024 * 1024) {
        toast.error('Image file too large. Max 200MB.');
        return;
      }
      if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
        toast.error('Only JPG and PNG images are allowed');
        return;
      }
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.item_category || !formData.item_description || !formData.location || !formData.date_reported || !formData.user_email) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('report_type', reportType);
      formDataToSend.append('item_category', formData.item_category);
      formDataToSend.append('item_description', formData.item_description);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('date_reported', formData.date_reported);
      formDataToSend.append('user_email', formData.user_email);
      
      if (image) {
        formDataToSend.append('image', image);
      }

      const response = await api.post('/reports', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success(`Report submitted! Your ticket number: ${response.data.ticket_number}`);
      setTimeout(() => {
        navigate('/results');
      }, 2000);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (selectedDate) => {
    if (selectedDate) {
      setDate(selectedDate);
      setFormData({ ...formData, date_reported: format(selectedDate, 'yyyy-MM-dd') });
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="glass-effect rounded-2xl p-8 shadow-xl">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2 text-gray-800" data-testid="report-page-title">
            Report {reportType} Item
          </h1>
          <p className="text-gray-600 mb-8">Fill in the details below to submit your report</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Report Type Toggle */}
            <div>
              <Label className="text-base font-semibold">Report Type *</Label>
              <div className="flex gap-4 mt-2">
                <Button
                  type="button"
                  onClick={() => setReportType('Lost')}
                  className={`flex-1 h-12 ${reportType === 'Lost' ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                  data-testid="report-type-lost"
                >
                  Lost Item
                </Button>
                <Button
                  type="button"
                  onClick={() => setReportType('Found')}
                  className={`flex-1 h-12 ${reportType === 'Found' ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                  data-testid="report-type-found"
                >
                  Found Item
                </Button>
              </div>
            </div>

            {/* Category */}
            <div>
              <Label htmlFor="category" className="text-base font-semibold">Category *</Label>
              <Select onValueChange={(value) => setFormData({ ...formData, item_category: value })} required>
                <SelectTrigger className="h-12 mt-2" data-testid="category-select">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat} data-testid={`category-${cat.toLowerCase().replace(/\s+/g, '-')}`}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description" className="text-base font-semibold">Item Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe the item in detail (color, brand, condition, etc.)"
                value={formData.item_description}
                onChange={(e) => setFormData({ ...formData, item_description: e.target.value })}
                className="mt-2 min-h-32"
                required
                data-testid="description-input"
              />
            </div>

            {/* Location */}
            <div>
              <Label htmlFor="location" className="text-base font-semibold">Location *</Label>
              <Select onValueChange={(value) => setFormData({ ...formData, location: value })} required>
                <SelectTrigger className="h-12 mt-2" data-testid="location-select">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map((loc) => (
                    <SelectItem key={loc} value={loc} data-testid={`location-${loc.toLowerCase().replace(/\s+/g, '-')}`}>
                      {loc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date */}
            <div>
              <Label className="text-base font-semibold">Date {reportType === 'Lost' ? 'Lost' : 'Found'} *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 mt-2 justify-start text-left font-normal"
                    data-testid="date-picker-button"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, 'PPP') : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={handleDateSelect}
                    disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="email" className="text-base font-semibold">Your Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@campus.edu"
                value={formData.user_email}
                onChange={(e) => setFormData({ ...formData, user_email: e.target.value })}
                className="h-12 mt-2"
                required
                data-testid="email-input"
              />
              <p className="text-sm text-gray-500 mt-1">You'll receive a ticket number via email</p>
            </div>

            {/* Image Upload */}
            <div>
              <Label htmlFor="image" className="text-base font-semibold">Upload Image (Optional)</Label>
              <div className="mt-2">
                <label htmlFor="image" className="cursor-pointer">
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-pink-400 transition-colors" data-testid="image-upload-area">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Preview" className="image-preview mx-auto" />
                    ) : (
                      <div>
                        <Upload className="mx-auto mb-4 text-gray-400" size={48} />
                        <p className="text-gray-600 font-medium">Click to upload image</p>
                        <p className="text-sm text-gray-500 mt-1">JPG or PNG (Max 200MB)</p>
                      </div>
                    )}
                  </div>
                  <input
                    id="image"
                    type="file"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleImageChange}
                    className="hidden"
                    data-testid="image-input"
                  />
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-14 text-lg font-semibold btn-primary text-white"
              data-testid="submit-report-button"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 animate-spin" size={20} />
                  Submitting...
                </>
              ) : (
                `Submit ${reportType} Report`
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;