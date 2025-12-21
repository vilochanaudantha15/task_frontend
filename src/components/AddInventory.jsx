import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FiPackage,
  FiFileText,
  FiUpload,
  FiX,
  FiCheck,
  FiAlertCircle,
  FiPlus,
  FiImage,
  FiChevronDown,
  FiArrowLeft,
  FiLoader
} from 'react-icons/fi';
import { HiOutlineSparkles, HiOutlineShieldCheck, HiOutlineRefresh } from 'react-icons/hi';
import "../scss/inventory.scss"

// Relative API base — works on localhost AND your server
const API_BASE = '/api';

const AddInventory = () => {
  const { branchId, categoryId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    item_name: '',
    quantity: '',
    condition: 'new',
    description: ''
  });

  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showConditionDropdown, setShowConditionDropdown] = useState(false);
  const [branchName, setBranchName] = useState('');
  const [categoryName, setCategoryName] = useState('');
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchBranchAndCategoryNames();
  }, [branchId, categoryId]);

  const fetchBranchAndCategoryNames = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      // Fetch branch name
      const branchResponse = await fetch(`${API_BASE}/branches/${branchId}`, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      if (branchResponse.ok) {
        const branchData = await branchResponse.json();
        setBranchName(branchData.data?.name || branchData.name || branchId.toUpperCase());
      } else {
        setBranchName(branchId.toUpperCase());
      }
      
      // Fetch category name
      const categoryResponse = await fetch(`${API_BASE}/categories/${categoryId}`, {
        headers: {
          ...headers,
          'Content-Type': 'application/json'
        }
      });
      
      if (categoryResponse.ok) {
        const categoryData = await categoryResponse.json();
        setCategoryName(categoryData.data?.name || categoryData.name || categoryId);
      } else {
        setCategoryName(categoryId);
      }
    } catch (error) {
      console.error('Error fetching names:', error);
      setBranchName(branchId.toUpperCase());
      setCategoryName(categoryId);
    }
  };

  const conditions = [
    { 
      value: 'new', 
      label: 'New', 
      icon: <HiOutlineSparkles />, 
      color: '#10b981',
      description: 'Brand new, never used'
    },
    { 
      value: 'like-new', 
      label: 'Like New', 
      icon: <HiOutlineShieldCheck />, 
      color: '#3b82f6',
      description: 'Minimal signs of use'
    },
    { 
      value: 'good', 
      label: 'Good', 
      icon: <FiCheck />, 
      color: '#8b5cf6',
      description: 'Some signs of wear but fully functional'
    },
    { 
      value: 'fair', 
      label: 'Fair', 
      icon: <HiOutlineRefresh />, 
      color: '#f59e0b',
      description: 'Visible wear but works well'
    },
    { 
      value: 'poor', 
      label: 'Poor', 
      icon: <FiAlertCircle />, 
      color: '#ef4444',
      description: 'Significant wear, needs attention'
    }
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleConditionSelect = (condition) => {
    setFormData(prev => ({
      ...prev,
      condition
    }));
    setShowConditionDropdown(false);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newImages = files.map(file => ({
      id: Date.now() + Math.random(),
      file,
      preview: URL.createObjectURL(file)
    }));
    setImages(prev => [...prev, ...newImages].slice(0, 12));
  };

  const handleRemoveImage = (id) => {
    const imageToRemove = images.find(img => img.id === id);
    if (imageToRemove && imageToRemove.preview) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleImageUpload({ target: { files } });
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.item_name.trim()) {
      newErrors.item_name = 'Item name is required';
    }
    
    if (!formData.quantity || isNaN(formData.quantity) || parseInt(formData.quantity) < 0) {
      newErrors.quantity = 'Valid quantity is required';
    }
    
    if (!formData.condition) {
      newErrors.condition = 'Please select item condition';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    // Get token from both localStorage and sessionStorage
    const localToken = localStorage.getItem('token');
    const sessionToken = sessionStorage.getItem('authToken');
    const token = localToken || sessionToken;
    
    // Check if token exists
    if (!token) {
      alert('Please login to add items');
      navigate('/login');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const formDataToSend = new FormData();
      
      // Add form data
      formDataToSend.append('branch_id', branchId);
      formDataToSend.append('category_id', categoryId);
      formDataToSend.append('item_name', formData.item_name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('quantity', formData.quantity);
      formDataToSend.append('item_condition', formData.condition);
      
      // Add images
      images.forEach((image, index) => {
        formDataToSend.append('images', image.file);
      });
      
      // Use relative API base
      const response = await fetch(`${API_BASE}/items`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type for FormData
        },
        body: formDataToSend
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add item');
      }
      
      const data = await response.json();
      console.log('Item added successfully:', data);
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error adding item:', error);
      
      // Check if token expired
      if (error.message.includes('token') || error.message.includes('Authentication')) {
        localStorage.removeItem('token');
        sessionStorage.removeItem('authToken');
        alert('Session expired. Please login again.');
        navigate('/login');
      } else {
        alert(`Error: ${error.message}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? All unsaved changes will be lost.')) {
      navigate(`/branches/${branchId}/categories/${categoryId}`);
    }
  };

  const getConditionDetails = (conditionValue) => {
    return conditions.find(c => c.value === conditionValue);
  };

  const selectedCondition = getConditionDetails(formData.condition);

  return (
    <>
      <div className="add-inventory">
        <div className="breadcrumb">
          <div className="breadcrumb-item">
            <a href="/branches">Branches</a>
          </div>
          <div className="breadcrumb-item">
            <a href={`/branches/${branchId}/categories`}>
              {branchName}
            </a>
          </div>
          <div className="breadcrumb-item">
            <a href={`/branches/${branchId}/categories/${categoryId}`}>
              {categoryName}
            </a>
          </div>
          <div className="breadcrumb-item active">
            Add New Item
          </div>
        </div>

        <div className="page-header">
          <div className="header-left">
            <h1>Add New Item</h1>
            <p className="subtitle">
              Add a new item to {categoryName} in {branchName}
            </p>
          </div>
          <div className="header-actions">
            <button className="btn-secondary" onClick={handleCancel}>
              <FiArrowLeft style={{ marginRight: '0.5rem' }} />
              Back
            </button>
            <button 
              className="btn-primary" 
              onClick={handleSubmit} 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FiLoader className="spinner" /> Saving...
                </>
              ) : 'Save Item'}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="form-container">
          <div className="form-section">
            <div className="section-title">
              <FiPackage className="icon" />
              Item Details
            </div>
            
            <div className="form-group">
              <label>Item Name <span className="required">*</span></label>
              <input
                type="text"
                name="item_name"
                value={formData.item_name}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter item name"
              />
              {errors.item_name && (
                <div className="error-message">
                  <FiAlertCircle /> {errors.item_name}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Quantity <span className="required">*</span></label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                className="form-input"
                placeholder="Enter quantity"
                min="0"
              />
              <div className="helper-text">
                Enter the number of units available
              </div>
              {errors.quantity && (
                <div className="error-message">
                  <FiAlertCircle /> {errors.quantity}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Condition <span className="required">*</span></label>
              <div className="condition-group">
                <div className="condition-select">
                  <div 
                    className="selected-option"
                    onClick={() => setShowConditionDropdown(!showConditionDropdown)}
                  >
                    <div 
                      className="condition-icon"
                      style={{ color: selectedCondition?.color }}
                    >
                      {selectedCondition?.icon}
                    </div>
                    <div className="condition-text">
                      {selectedCondition?.label}
                    </div>
                    <FiChevronDown 
                      className={`chevron ${showConditionDropdown ? 'open' : ''}`} 
                    />
                  </div>
                  
                  {showConditionDropdown && (
                    <div className="dropdown">
                      {conditions.map((condition) => (
                        <div
                          key={condition.value}
                          className={`option ${formData.condition === condition.value ? 'selected' : ''}`}
                          onClick={() => handleConditionSelect(condition.value)}
                          style={{
                            borderLeft: `3px solid ${condition.color}`
                          }}
                        >
                          <div className="option-icon" style={{ color: condition.color }}>
                            {condition.icon}
                          </div>
                          <div className="option-text">
                            <div style={{ fontWeight: '600' }}>{condition.label}</div>
                            <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                              {condition.description}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              {errors.condition && (
                <div className="error-message">
                  <FiAlertCircle /> {errors.condition}
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Description <span className="required">*</span></label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-input textarea"
                placeholder="Describe the item in detail..."
                rows="4"
              />
              <div className="helper-text">
                Provide a detailed description of the item including features, specifications, etc.
              </div>
              {errors.description && (
                <div className="error-message">
                  <FiAlertCircle /> {errors.description}
                </div>
              )}
            </div>
          </div>

          <div className="form-section">
            <div className="section-title">
              <FiImage className="icon" />
              Images
            </div>

            <div className="form-group">
              <div className="image-upload-section">
                <div 
                  className={`upload-area ${dragOver ? 'drag-over' : ''}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="upload-icon">
                    <FiUpload />
                  </div>
                  <div className="upload-text">
                    <h3>Upload Images</h3>
                    <p>Drag & drop images here or click to browse</p>
                    <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
                      Supports JPG, PNG, WEBP (Max 5MB each)
                    </p>
                  </div>
                  <button 
                    type="button" 
                    className="upload-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                  >
                    <FiUpload /> Browse Files
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />
                </div>

                {images.length > 0 && (
                  <div className="image-preview">
                    {images.map((image) => (
                      <div key={image.id} className="preview-item">
                        <img 
                          src={image.preview} 
                          alt={`Preview ${image.id}`}
                          onLoad={() => {
                            URL.revokeObjectURL(image.preview);
                          }}
                        />
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage(image.id);
                          }}
                        >
                          <FiX />
                        </button>
                      </div>
                    ))}
                    
                    {images.length < 12 && (
                      <div 
                        className="add-more"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <FiPlus />
                        <span>Add More</span>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="helper-text" style={{ marginTop: '1rem' }}>
                  Upload up to 12 images. First image will be used as the main display.
                  {images.length > 0 && (
                    <span style={{ marginLeft: '0.5rem', color: '#10b981' }}>
                      {images.length} image{images.length !== 1 ? 's' : ''} uploaded
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn-cancel"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FiLoader className="spinner" /> Adding to Inventory...
                </>
              ) : 'Add to Inventory'}
            </button>
          </div>
        </form>
      </div>

      {showSuccessModal && (
        <div className="success-modal-overlay">
          <div className="success-modal-content">
            <div className="success-icon">
              <FiCheck />
            </div>
            <h2>Item Added Successfully!</h2>
            <p>
              Your item has been added to {categoryName} 
              in {branchName}.
              {images.length > 0 && ' Images are being processed.'}
            </p>
            <div className="modal-actions">
              <button 
                className="modal-btn btn-primary"
                onClick={() => navigate(`/branches/${branchId}/categories/${categoryId}`)}
              >
                View Items
              </button>
              <button 
                className="modal-btn btn-primary"
                onClick={() => {
                  setShowSuccessModal(false);
                  setFormData({
                    item_name: '',
                    quantity: '',
                    condition: 'new',
                    description: ''
                  });
                  setImages([]);
                }}
              >
                Add Another
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AddInventory;