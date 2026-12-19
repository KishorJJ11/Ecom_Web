import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { MdEdit } from 'react-icons/md';
import * as api from '../api/client';
import '../Styles/Profile.css';

function Profile({ currentUser, currentUserRole, setCurrentUser, setUserAvatar }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [userData, setUserData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    phone: '',
    address: '',
    profilePic: '',
  });

  const isAdmin = currentUserRole === 'admin';

  const fetchUserData = useCallback(async () => {
    try {
      const res = await api.getUser(currentUser);
      if (res) {
        setUserData(res);
        setFormData({
          username: res.username,
          phone: res.phone || '',
          address: res.address || '',
          profilePic: res.profilePic || '',
        });
      }
    } catch (err) {
      toast.error(api.getErrorMessage(err, 'Failed to load profile details.'));
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      navigate('/');
    } else {
      fetchUserData();
    }
  }, [currentUser, navigate, fetchUserData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error('Please select an image under 3MB.');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, profilePic: reader.result }));
    };
  };

  const triggerFileInput = () => {
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const updated = await api.updateUser(currentUser, formData);
      toast.success('Profile updated successfully');

      if (updated.username && updated.username !== currentUser) {
        setCurrentUser(updated.username);
      }

      if (setUserAvatar) {
        setUserAvatar(updated.profilePic || null);
      }

      setUserData(updated);
      setIsEditing(false);
    } catch (error) {
      toast.error(api.getErrorMessage(error, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (!userData) return <div className="loading">Loading Profile Details...</div>;

  return (
    <div className="profile-container">
      <h2 className="profile-title">{isAdmin ? 'Administrator Profile' : 'My Profile'}</h2>

      <div className="profile-card">
        <div
          className="profile-header"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '25px',
            marginBottom: '30px',
          }}
        >
          <div
            className="avatar-wrapper"
            onClick={triggerFileInput}
            style={{
              position: 'relative',
              width: '110px',
              height: '110px',
              cursor: isEditing ? 'pointer' : 'default',
            }}
          >
            {formData.profilePic ? (
              <img
                src={formData.profilePic}
                alt="Profile"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '4px solid #fff',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  background: '#f4bf2fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '45px',
                  fontWeight: 'bold',
                  color: '#000',
                  border: '4px solid #fff',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                }}
              >
                {formData.username.charAt(0).toUpperCase()}
              </div>
            )}

            {isEditing && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '5px',
                  right: '0',
                  background: 'white',
                  borderRadius: '50%',
                  padding: '8px',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #eee',
                }}
              >
                <MdEdit size={18} color="#000" />
              </div>
            )}
          </div>

          {isEditing && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: '#b2bec3', fontSize: '13px', fontStyle: 'italic', marginTop: '4px' }}>
                Click avatar to edit photo (max 3MB)
              </span>
            </div>
          )}

          <input
            type="file"
            ref={fileInputRef}
            style={{ display: 'none' }}
            accept="image/*"
            onChange={handleImageUpload}
          />
        </div>

        <div className="profile-details">
          <div className="detail-row">
            <span className="label">Username:</span>
            {isEditing ? (
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="edit-input"
                disabled={isAdmin}
              />
            ) : (
              <span className="value" style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                {userData.username}
              </span>
            )}
          </div>

          <div className="detail-row">
            <span className="label">Email Address:</span>
            <span className="value" style={{ color: '#555' }}>
              {userData.email}
            </span>
          </div>

          <div className="detail-row">
            <span className="label">Phone Number:</span>
            {isEditing ? (
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="edit-input"
              />
            ) : (
              <span className="value">{userData.phone || 'Not Provided'}</span>
            )}
          </div>

          <div className="detail-row">
            <span className="label">Delivery Address:</span>
            {isEditing ? (
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="edit-input"
                style={{ height: '80px', resize: 'none' }}
              />
            ) : (
              <span className="value">{userData.address || 'No address saved'}</span>
            )}
          </div>
        </div>

        <div className="profile-actions">
          {isEditing ? (
            <>
              <button className="save-btn" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                className="cancel-btn"
                onClick={() => {
                  setIsEditing(false);
                  setFormData({
                    username: userData.username,
                    phone: userData.phone || '',
                    address: userData.address || '',
                    profilePic: userData.profilePic || '',
                  });
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <button className="edit-btn" onClick={() => setIsEditing(true)}>
              Edit Profile
            </button>
          )}

          {isAdmin && !isEditing && (
            <button
              className="edit-btn"
              onClick={() => navigate('/admin')}
              style={{ backgroundColor: '#d63031', marginTop: '10px' }}
            >
              Access Admin Dashboard
            </button>
          )}
        </div>

        <button className="back-home-btn" onClick={() => navigate('/')}>
          ← Back to Shopping
        </button>
      </div>
    </div>
  );
}

export default Profile;
