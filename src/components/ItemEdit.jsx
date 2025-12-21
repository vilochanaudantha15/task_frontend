import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiArrowLeft,
  FiSave,
  FiTrash2,
  FiUpload,
  FiX,
  FiImage,
  FiPackage,
  FiHash,
  FiFileText,
  FiLoader,
  FiAlertCircle
} from 'react-icons/fi';
import { toast } from 'react-toastify';

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const ItemEdit = () => {
  const { itemId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    item_name: '',
    description: '',
    quantity: '',
    item_condition: 'good'
  });

  const [newImages, setNewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [item, setItem] = useState(null);
  const [errors, setErrors] = useState({});
  const fileInputRef = React.useRef(null);

  useEffect(() => {
    fetchItem();
  }, [itemId]);

  const fetchItem = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_BASE}/items/${itemId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch item');
      }

      const data = await response.json();
      const itemData = data.data || data;
      setItem(itemData);
      
      setFormData({
        item_name: itemData.item_name || '',
        description: itemData.description || '',
        quantity: itemData.quantity || '',
        item_condition: itemData.item_condition || 'good'
      });

      if (itemData.images) {
        setExistingImages(itemData.images.map((img, index) => ({
          ...img,
          id: img.id || `existing-${index}`,
          path: img.path || img
        })));
      }
    } catch (error) {
      console.error('Error fetching item:', error);
      toast.error('Failed to load item');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.item_name.trim()) {
      newErrors.item_name = 'Item name is required';
    }
    
    if (!formData.quantity || isNaN(formData.quantity) || parseInt(formData.quantity) < 0) {
      newErrors.quantity = 'Valid quantity is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImageFiles = files.map(file => ({
      id: Date.now() + Math.random(),
      file,
      preview: URL.createObjectURL(file),
      isNew: true
    }));
    setNewImages(prev => [...prev, ...newImageFiles].slice(0, 12));
  };

  const handleRemoveNewImage = (id) => {
    const imageToRemove = newImages.find(img => img.id === id);
    if (imageToRemove && imageToRemove.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    setNewImages(prev => prev.filter(img => img.id !== id));
  };

  const handleRemoveExistingImage = (imageId) => {
    setImagesToDelete(prev => [...prev, imageId]);
    setExistingImages(prev => prev.filter(img => img.id !== imageId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const formDataToSend = new FormData();

      // Add form data
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });

      // Add new images
      newImages.forEach((image) => {
        if (image.isNew) {
          formDataToSend.append('images', image.file);
        }
      });

      // Add images to delete
      if (imagesToDelete.length > 0) {
        formDataToSend.append('images_to_delete', JSON.stringify(imagesToDelete));
      }

      const response = await fetch(`${API_BASE}/items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type for FormData
        },
        body: formDataToSend
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update item');
      }

      const data = await response.json();
      toast.success('Item updated successfully');
      
      // Redirect to item view
      navigate(`/items/${itemId}`);
    } catch (error) {
      console.error('Error updating item:', error);
      
      // Check if token expired
      if (error.message.includes('token') || error.message.includes('Authentication')) {
        localStorage.removeItem('token');
        sessionStorage.removeItem('authToken');
        toast.error('Session expired. Please login again.');
        navigate('/login');
      } else {
        toast.error(error.message || 'Failed to update item');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_BASE}/items/${itemId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.ok) {
          toast.success('Item deleted successfully');
          navigate(`/branches/${item.branch_id}/categories/${item.category_id}`);
        } else {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to delete item');
        }
      } catch (error) {
        console.error('Error deleting item:', error);
        toast.error(error.message || 'Failed to delete item');
      }
    }
  };

  const handleBack = () => {
    if (item) {
      navigate(`/items/${itemId}`);
    } else {
      navigate(-1);
    }
  };

  const conditions = [
    { value: 'new', label: 'New' },
    { value: 'like-new', label: 'Like New' },
    { value: 'good', label: 'Good' },
    { value: 'fair', label: 'Fair' },
    { value: 'poor', label: 'Poor' }
  ];

  if (loading) {
    return (
      <div className="item-edit-page" style={{ padding: '2rem' }}>
        <div className="loading" style={{ textAlign: 'center', padding: '4rem' }}>
          <FiLoader style={{ 
            fontSize: '3rem', 
            animation: 'spin 1s linear infinite',
            color: '#3b82f6'
          }} />
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading item...</p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="item-edit-page" style={{ padding: '2rem' }}>
        <button 
          onClick={handleBack}
          style={{
            padding: '0.5rem 1rem',
            background: '#f3f4f6',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            color: '#4b5563',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '2rem'
          }}
        >
          <FiArrowLeft /> Back
        </button>
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem 2rem',
          background: '#f9fafb',
          borderRadius: '0.5rem'
        }}>
          <FiAlertCircle style={{ fontSize: '3rem', color: '#9ca3af', marginBottom: '1rem' }} />
          <h2 style={{ color: '#374151', marginBottom: '0.5rem' }}>Item not found</h2>
          <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
            The item you're trying to edit doesn't exist or has been removed.
          </p>
          <button 
            onClick={() => navigate('/branches')}
            style={{
              padding: '0.75rem 1.5rem',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            Go to Branches
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="item-edit-page" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Breadcrumb */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.5rem',
        marginBottom: '2rem',
        fontSize: '0.875rem',
        color: '#6b7280'
      }}>
        <a href="/branches" style={{ color: '#3b82f6', textDecoration: 'none' }}>Branches</a>
        <span style={{ color: '#9ca3af' }}>›</span>
        {item.branch_id && (
          <>
            <a 
              href={`/branches/${item.branch_id}/categories`}
              style={{ color: '#3b82f6', textDecoration: 'none' }}
            >
              {item.branch_name || `Branch ${item.branch_id}`}
            </a>
            <span style={{ color: '#9ca3af' }}>›</span>
          </>
        )}
        {item.category_id && (
          <>
            <a 
              href={`/branches/${item.branch_id}/categories/${item.category_id}`}
              style={{ color: '#3b82f6', textDecoration: 'none' }}
            >
              {item.category_name || `Category ${item.category_id}`}
            </a>
            <span style={{ color: '#9ca3af' }}>›</span>
          </>
        )}
        <a 
          href={`/items/${itemId}`}
          style={{ color: '#3b82f6', textDecoration: 'none' }}
        >
          {item.item_name}
        </a>
        <span style={{ color: '#9ca3af' }}>›</span>
        <span style={{ color: '#374151', fontWeight: '500' }}>Edit</span>
      </div>

      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: '2rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid #e5e7eb'
      }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1f2937', margin: 0 }}>
            Edit Item
          </h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Update item details for {item.item_name}
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            onClick={handleBack}
            style={{
              padding: '0.625rem 1.25rem',
              background: 'white',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              color: '#374151',
              fontWeight: '500',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <FiArrowLeft /> Cancel
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Item Details Section */}
        <div style={{ 
          background: 'white', 
          borderRadius: '0.75rem', 
          padding: '2rem',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}>
            <FiPackage style={{ color: '#3b82f6', fontSize: '1.25rem' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', margin: 0 }}>
              Item Details
            </h2>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Item Name */}
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#374151'
              }}>
                Item Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                type="text"
                name="item_name"
                value={formData.item_name}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${errors.item_name ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  transition: 'border-color 0.2s'
                }}
                placeholder="Enter item name"
              />
              {errors.item_name && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  marginTop: '0.5rem',
                  color: '#ef4444',
                  fontSize: '0.875rem'
                }}>
                  <FiAlertCircle /> {errors.item_name}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#374151'
              }}>
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  minHeight: '120px',
                  resize: 'vertical'
                }}
                placeholder="Describe the item..."
              />
            </div>

            {/* Quantity */}
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#374151'
              }}>
                Quantity <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${errors.quantity ? '#ef4444' : '#d1d5db'}`,
                  borderRadius: '0.5rem',
                  fontSize: '1rem'
                }}
                placeholder="Enter quantity"
                min="0"
              />
              {errors.quantity && (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  marginTop: '0.5rem',
                  color: '#ef4444',
                  fontSize: '0.875rem'
                }}>
                  <FiAlertCircle /> {errors.quantity}
                </div>
              )}
            </div>

            {/* Condition */}
            <div>
              <label style={{ 
                display: 'block', 
                marginBottom: '0.5rem',
                fontWeight: '500',
                color: '#374151'
              }}>
                Condition
              </label>
              <select
                name="item_condition"
                value={formData.item_condition}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  background: 'white'
                }}
              >
                {conditions.map((condition) => (
                  <option key={condition.value} value={condition.value}>
                    {condition.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Images Section */}
        <div style={{ 
          background: 'white', 
          borderRadius: '0.75rem', 
          padding: '2rem',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}>
            <FiImage style={{ color: '#3b82f6', fontSize: '1.25rem' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', margin: 0 }}>
              Images
            </h2>
          </div>

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#4b5563', marginBottom: '1rem' }}>
                Current Images ({existingImages.length})
              </h3>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                gap: '1rem'
              }}>
                {existingImages.map((image, index) => (
                  <div key={image.id} style={{ position: 'relative' }}>
                    <div style={{
                      width: '100%',
                      paddingTop: '100%',
                      position: 'relative',
                      background: '#f9fafb',
                      borderRadius: '0.5rem',
                      overflow: 'hidden',
                      border: '1px solid #e5e7eb'
                    }}>
                      <img 
                        src={`${API_BASE}${image.path}`} 
                        alt={`Existing ${index + 1}`}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveExistingImage(image.id)}
                      style={{
                        position: 'absolute',
                        top: '0.25rem',
                        right: '0.25rem',
                        width: '24px',
                        height: '24px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '0.75rem'
                      }}
                    >
                      <FiX />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Images Upload */}
          <div>
            <div 
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: '2px dashed #d1d5db',
                borderRadius: '0.75rem',
                padding: '2rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'border-color 0.2s',
                background: '#f9fafb',
                marginBottom: '1rem'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = '#9ca3af'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
            >
              <FiUpload style={{ fontSize: '2rem', color: '#9ca3af', marginBottom: '1rem' }} />
              <div style={{ fontSize: '1rem', fontWeight: '500', color: '#4b5563', marginBottom: '0.5rem' }}>
                Upload New Images
              </div>
              <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Click or drag to upload images (Max 12 total)
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
            </div>

            {/* New Images Preview */}
            {newImages.length > 0 && (
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '600', color: '#4b5563', marginBottom: '1rem' }}>
                  New Images ({newImages.length})
                </h3>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                  gap: '1rem'
                }}>
                  {newImages.map((image) => (
                    <div key={image.id} style={{ position: 'relative' }}>
                      <div style={{
                        width: '100%',
                        paddingTop: '100%',
                        position: 'relative',
                        background: '#f9fafb',
                        borderRadius: '0.5rem',
                        overflow: 'hidden',
                        border: '1px solid #3b82f6'
                      }}>
                        <img 
                          src={image.preview} 
                          alt="New upload"
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveNewImage(image.id)}
                        style={{
                          position: 'absolute',
                          top: '0.25rem',
                          right: '0.25rem',
                          width: '24px',
                          height: '24px',
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          fontSize: '0.75rem'
                        }}
                      >
                        <FiX />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ 
              fontSize: '0.875rem', 
              color: '#6b7280', 
              marginTop: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                Maximum 12 images total. Supported formats: JPG, PNG, WEBP
              </div>
              <div style={{ color: '#10b981', fontWeight: '500' }}>
                {existingImages.length + newImages.length} image{(existingImages.length + newImages.length) !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '1.5rem',
          borderTop: '1px solid #e5e7eb'
        }}>
          <div>
            <button
              type="button"
              onClick={handleDelete}
              style={{
                padding: '0.625rem 1.25rem',
                background: 'white',
                border: '1px solid #ef4444',
                borderRadius: '0.5rem',
                color: '#ef4444',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              <FiTrash2 /> Delete Item
            </button>
          </div>
          
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={handleBack}
              style={{
                padding: '0.625rem 1.25rem',
                background: 'white',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
                color: '#374151',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '0.625rem 1.25rem',
                background: '#3b82f6',
                border: 'none',
                borderRadius: '0.5rem',
                color: 'white',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                opacity: saving ? 0.7 : 1
              }}
            >
              {saving ? (
                <>
                  <FiLoader style={{ animation: 'spin 1s linear infinite' }} /> Saving...
                </>
              ) : (
                <>
                  <FiSave /> Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        .item-edit-page a:hover {
          text-decoration: underline;
        }
        
        .item-edit-page button:disabled {
          cursor: not-allowed;
        }
        
        .item-edit-page input:focus,
        .item-edit-page textarea:focus,
        .item-edit-page select:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
      `}</style>
    </div>
  );
};

export default ItemEdit;