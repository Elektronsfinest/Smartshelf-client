import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

interface MiniProfileProps {
  userId: number;
  onClose: () => void;
}

interface UserProfile {
  id: number;
  nickname: string;
  friend_code: string;
  last_seen: string | null;
  profile_pic: string | null;
  latest_book: string | null;
}

const API = import.meta.env.VITE_API_URL as string;

// Deterministic avatar colour derived from the author's name (matching Forum.tsx)
function avatarBg(name: string) {
  const palette = [
    "#B71C1C", "#8D3A2C", "#5D4037", "#6A6A3F",
    "#4A6741", "#2E6B6B", "#1A4F72", "#4A3770",
  ];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0x7fffffff;
  return palette[h % palette.length];
}

export default function MiniProfile({ userId, onClose }: MiniProfileProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userId) return;
    
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API}/users/${userId}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setProfile(await res.json());
        }
      } catch (err) {
        console.error("Failed to fetch profile", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  if (!userId) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose}>
      <div 
        className="bg-surface w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden animate-fade-in border border-outline-variant/30"
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center gap-4">
            <span className="material-symbols-outlined animate-spin text-primary text-4xl">sync</span>
            <p className="text-secondary font-body text-sm">Loading profile...</p>
          </div>
        ) : profile ? (
          <>
            <div className="h-28 bg-gradient-to-br from-primary/20 to-primary/5 relative">
              <button 
                onClick={onClose}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center hover:bg-white/40 transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-on-surface">close</span>
              </button>
            </div>
            
            <div className="px-8 pb-8 -mt-14 text-center">
              <div className="relative inline-block group">
                {profile.profile_pic ? (
                  <img 
                    src={`${API}${profile.profile_pic}`} 
                    className="w-28 h-28 rounded-full object-cover border-4 border-surface shadow-xl group-hover:scale-105 transition-transform duration-300"
                    alt={profile.nickname}
                  />
                ) : (
                  <div 
                    className="w-28 h-28 rounded-full text-white flex items-center justify-center text-4xl font-bold border-4 border-surface shadow-xl group-hover:scale-105 transition-transform duration-300 font-label"
                    style={{ background: avatarBg(profile.nickname) }}
                  >
                    {profile.nickname[0].toUpperCase()}
                  </div>
                )}
              </div>
              
              <div className="mt-4 mb-6">
                <h3 className="serif text-3xl font-bold text-on-surface leading-tight">{profile.nickname}</h3>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <p className="text-secondary text-xs font-body font-semibold uppercase tracking-wider">
                    {profile.last_seen ? `Seen ${new Date(profile.last_seen + "Z").toLocaleDateString()}` : 'New member'}
                  </p>
                </div>
              </div>
              
              <div className="bg-surface-container-low rounded-2xl p-5 mb-8 text-left border border-outline-variant/20 shadow-inner">
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-primary text-lg">menu_book</span>
                  <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-outline">Current Reading</p>
                </div>
                <p className="text-on-surface font-body font-bold text-lg truncate italic serif">
                  {profile.latest_book || "Taking a break..."}
                </p>
              </div>
              
              <button 
                onClick={() => {
                  navigate(`/profile/${profile.id}`);
                  onClose();
                }}
                className="w-full bg-primary text-on-primary py-4 rounded-2xl font-label font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3 active:scale-[0.98]"
              >
                <span className="font-label">View Full Profile</span>
                <span className="material-symbols-outlined text-xl">arrow_forward</span>
              </button>
            </div>
          </>
        ) : (
          <div className="p-12 text-center text-secondary">
            <span className="material-symbols-outlined text-5xl mb-4 block opacity-50">person_off</span>
            <p className="font-body">Could not load user profile.</p>
            <button onClick={onClose} className="mt-6 text-primary font-bold hover:underline">Close</button>
          </div>
        )}
      </div>
    </div>
  );
}
