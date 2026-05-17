import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

export default function Settings() {
  const [nickname, setNickname] = useState("");
  const [bio, setBio] = useState("");
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [profilePicUrl, setProfilePicUrl] = useState("");
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const { t } = useTranslation();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    
    // Fetch current user data
    fetch(`${import.meta.env.VITE_API_URL}/users/me/`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => res.json())
    .then(data => {
      setNickname(data.nickname);
      setProfilePicUrl(data.profile_pic || "");
      setUserId(data.id);
      setBio(data.bio || "");
    })
    .catch(err => console.error(err));
  }, [token, navigate]);

  const handleNicknameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me/nickname`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ nickname })
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to update nickname");
      }
      setSuccess("Nickname updated successfully");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me/bio`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ bio })
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to update bio");
      }
      setSuccess("Bio updated successfully");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProfilePicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profilePic) return;
    
    setLoading(true);
    setError("");
    setSuccess("");
    
    try {
      // First upload the image
      const formData = new FormData();
      formData.append("file", profilePic);
      
      const uploadRes = await fetch(`${import.meta.env.VITE_API_URL}/upload/`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });
      
      if (!uploadRes.ok) {
        throw new Error("Failed to upload image");
      }
      
      const uploadData = await uploadRes.json();
      const newPicUrl = uploadData.url;
      
      // Then update the user profile
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/me/profile_pic`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ url: newPicUrl })
      });
      
      if (!res.ok) {
        throw new Error("Failed to update profile picture");
      }
      
      setProfilePicUrl(newPicUrl);
      setSuccess("Profile picture updated successfully");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-screen-md mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="serif text-4xl text-on-surface">{t('settings.title')}</h1>
        {userId && (
          <button 
            onClick={() => navigate(`/profile/${userId}`)}
            className="flex items-center space-x-2 bg-secondary-container text-on-secondary-container px-4 py-2 rounded-full text-sm font-bold hover:bg-secondary-container/80 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">visibility</span>
            <span>{t('settings.view_profile', 'View Public Profile')}</span>
          </button>
        )}
      </div>
      
      {error && (
        <div className="bg-red-100 text-red-800 p-4 rounded-md mb-6 font-body">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 text-green-800 p-4 rounded-md mb-6 font-body">
          {success}
        </div>
      )}
      
      <div className="bg-surface-container-low p-8 rounded-xl shadow-sm border border-outline-variant/30 mb-8">
        <h2 className="serif text-2xl mb-6 text-on-surface">{t('settings.profile_pic')}</h2>
        <div className="flex items-center space-x-8 mb-6">
          <div className="w-24 h-24 rounded-full overflow-hidden bg-surface-container-highest border-2 border-outline-variant flex items-center justify-center flex-none">
            {profilePicUrl ? (
              <img src={`${import.meta.env.VITE_API_URL}${profilePicUrl}`} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="material-symbols-outlined text-4xl text-outline">person</span>
            )}
          </div>
          <form onSubmit={handleProfilePicSubmit} className="flex-1">
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => setProfilePic(e.target.files?.[0] || null)}
              className="block w-full text-sm text-secondary file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 transition-all mb-4"
            />
            <button 
              type="submit" 
              disabled={loading || !profilePic}
              className="bg-primary text-on-primary px-6 py-2 rounded-md font-bold text-sm hover:opacity-90 disabled:opacity-50 transition-all"
            >
              {t('settings.update_pic')}
            </button>
          </form>
        </div>
      </div>
      
      <div className="bg-surface-container-low p-8 rounded-xl shadow-sm border border-outline-variant/30">
        <h2 className="serif text-2xl mb-6 text-on-surface">{t('settings.nickname')}</h2>
        <form onSubmit={handleNicknameSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-bold text-on-surface mb-2">{t('settings.new_nickname')}</label>
            <input 
              type="text" 
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full bg-surface border border-outline-variant rounded-md px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors"
              required
            />
            <p className="text-xs text-secondary mt-2">{t('settings.nickname_hint')}</p>
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="bg-primary text-on-primary px-6 py-2 rounded-md font-bold text-sm hover:opacity-90 disabled:opacity-50 transition-all"
          >
            {t('settings.update_nickname')}
          </button>
        </form>
      </div>
      
      <div className="bg-surface-container-low p-8 rounded-xl shadow-sm border border-outline-variant/30 mt-8">
        <h2 className="serif text-2xl mb-6 text-on-surface">About Me</h2>
        <form onSubmit={handleBioSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-bold text-on-surface mb-2">Short Bio</label>
            <textarea 
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full bg-surface border border-outline-variant rounded-md px-4 py-3 text-on-surface focus:outline-none focus:border-primary transition-colors min-h-[120px]"
              placeholder="Tell others a little bit about yourself..."
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="bg-primary text-on-primary px-6 py-2 rounded-md font-bold text-sm hover:opacity-90 disabled:opacity-50 transition-all"
          >
            Update Bio
          </button>
        </form>
      </div>
    </div>
  );
}
