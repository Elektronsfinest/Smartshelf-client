import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useTranslation } from "react-i18next";

interface UserProfile {
  id: number;
  nickname: string;
  friend_code: string;
  last_seen: string | null;
  profile_pic: string | null;
  latest_book: string | null;
  bio: string | null;
  is_admin: boolean;
  is_self: boolean;
}

interface UserBook {
  id: string;
  title: string;
  cover_url: string;
}

const API = import.meta.env.VITE_API_URL as string;

// Deterministic avatar colour
function avatarBg(name: string) {
  const palette = [
    "#B71C1C", "#8D3A2C", "#5D4037", "#6A6A3F",
    "#4A6741", "#2E6B6B", "#1A4F72", "#4A3770",
  ];
  let h = 0;
  if (name) {
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0x7fffffff;
  }
  return palette[h % palette.length];
}

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [books, setBooks] = useState<UserBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchData = async () => {
      try {
        const [profileRes, booksRes] = await Promise.all([
          fetch(`${API}/users/${userId}/profile`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API}/users/${userId}/books`, {
            headers: { Authorization: `Bearer ${token}` },
          })
        ]);

        if (profileRes.ok) {
          setProfile(await profileRes.json());
        } else {
          setError("User not found");
        }

        if (booksRes.ok) {
          setBooks(await booksRes.json());
        }
      } catch (err) {
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <span className="material-symbols-outlined animate-spin text-primary text-5xl">sync</span>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface p-6">
        <span className="material-symbols-outlined text-6xl text-outline mb-4">error</span>
        <h2 className="serif text-3xl text-on-surface mb-2">{error || "User not found"}</h2>
        <button onClick={() => navigate(-1)} className="text-primary font-bold hover:underline">Go back</button>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen pb-20">
      {/* Header / Cover area */}
      <div className="h-64 bg-gradient-to-r from-primary/10 via-primary/5 to-surface-container relative">
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/40 transition-all text-on-surface font-bold text-sm shadow-sm"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back
        </button>
      </div>

      <div className="max-w-5xl mx-auto px-6">
        {/* Profile Info Card */}
        <div className="bg-surface-container-lowest -mt-32 rounded-3xl p-8 shadow-xl border border-outline-variant/30 flex flex-col md:flex-row gap-8 items-start relative z-10">
          <div className="relative shrink-0">
            {profile.profile_pic ? (
              <img 
                src={`${API}${profile.profile_pic}`} 
                className="w-48 h-48 rounded-3xl object-cover border-8 border-surface shadow-lg"
                alt={profile.nickname}
              />
            ) : (
              <div 
                className="w-48 h-48 rounded-3xl text-white flex items-center justify-center text-6xl font-bold border-8 border-surface shadow-lg font-label"
                style={{ background: avatarBg(profile.nickname) }}
              >
                {profile.nickname[0].toUpperCase()}
              </div>
            )}
            <div className="absolute -bottom-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-4 border-surface"></div>
          </div>

          <div className="flex-1 pt-4">
            <div className="flex flex-wrap items-center gap-4 mb-2">
              <h1 className="serif text-5xl font-bold text-on-surface">{profile.nickname}</h1>
              {profile.is_admin ? (
                <span className="bg-red-500/10 text-red-500 border border-red-500/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Admin</span>
              ) : (
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">Member</span>
              )}
            </div>
            
            <p className="text-secondary font-body mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">schedule</span>
              {profile.last_seen ? `Last active ${new Date(profile.last_seen + "Z").toLocaleString()}` : 'Recently joined'}
            </p>

            {profile.bio && (
              <p className="text-on-surface font-body mb-6 max-w-2xl leading-relaxed">
                {profile.bio}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <div className="bg-surface-container-low px-5 py-3 rounded-2xl border border-outline-variant/20 flex flex-col">
                <span className="text-[10px] uppercase font-bold text-outline tracking-widest">Library</span>
                <span className="text-xl font-bold text-on-surface">{books.length} Books</span>
              </div>
              <div className="bg-surface-container-low px-5 py-3 rounded-2xl border border-outline-variant/20 flex flex-col">
                <span className="text-[10px] uppercase font-bold text-outline tracking-widest">Friend Code</span>
                <span className="text-xl font-bold text-on-surface">{profile.friend_code || "---"}</span>
              </div>
            </div>
          </div>

          <div className="md:self-center">
            {!profile.is_self && (
              <button className="bg-primary text-on-primary px-8 py-3 rounded-2xl font-label font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20">
                <span className="material-symbols-outlined">person_add</span>
                Send Request
              </button>
            )}
          </div>
        </div>

        {/* Content Tabs / Sections */}
        <div className="mt-12">
          <div className="flex items-center gap-8 mb-8 border-b border-outline-variant/30">
            <button className="pb-4 border-b-2 border-primary text-on-surface font-bold px-2">Library</button>
          </div>

          {books.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {books.map((book) => (
                <div key={book.id} className="group cursor-pointer">
                  <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-md group-hover:shadow-xl transition-all duration-300 mb-3 relative">
                    <img 
                      src={book.cover_url} 
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors"></div>
                  </div>
                  <h4 className="font-bold text-on-surface text-sm line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                    {book.title}
                  </h4>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-surface-container-low rounded-3xl border-2 border-dashed border-outline-variant/30">
              <span className="material-symbols-outlined text-5xl text-outline mb-3 block">book</span>
              <p className="text-secondary font-body">This user hasn't added any books yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
