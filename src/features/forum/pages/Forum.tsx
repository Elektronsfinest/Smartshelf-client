import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import MiniProfile from "../../../components/MiniProfile";

const API = import.meta.env.VITE_API_URL as string;

interface ForumPost {
  id: number;
  content: string;
  image_url: string | null;
  timestamp: string;
  user_id: number;
  nickname: string;
}

function timeAgo(ts: string) {
  const diff = (Date.now() - new Date(ts + "Z").getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// Deterministic avatar colour derived from the author's name
function avatarBg(name: string) {
  const palette = [
    "#B71C1C", "#8D3A2C", "#5D4037", "#6A6A3F",
    "#4A6741", "#2E6B6B", "#1A4F72", "#4A3770",
  ];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0x7fffffff;
  return palette[h % palette.length];
}

export default function Forum() {
  const token = localStorage.getItem("token");

  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [charCount, setCharCount] = useState(0);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();
  const MAX_CHARS = 1000;

  const fetchPosts = async () => {
    try {
      const res = await fetch(`${API}/forum/posts/`);
      if (res.ok) setPosts(await res.json());
    } catch {
      setError(t('forum.could_not_load'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = "Forum — Smartshelf";
    fetchPosts();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setImagePreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageFile) return;
    setSubmitting(true);
    setError(null);

    try {
      let imageUrl: string | null = null;

      if (imageFile) {
        const form = new FormData();
        form.append("file", imageFile);
        const uploadRes = await fetch(`${API}/upload/`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: form,
        });
        if (!uploadRes.ok) {
          const detail = await uploadRes.json().catch(() => null);
          throw new Error(t('forum.upload_failed', { status: uploadRes.status, detail: detail?.detail ?? uploadRes.statusText }));
        }
        imageUrl = (await uploadRes.json()).url;
      }

      const postRes = await fetch(`${API}/forum/posts/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: content.trim(), image_url: imageUrl }),
      });

      if (!postRes.ok) throw new Error(t('forum.failed_create'));

      setContent("");
      clearImage();
      setCharCount(0);
      await fetchPosts();
    } catch (err: any) {
      setError(err.message || t('forum.something_wrong'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-24">
      {/* Page heading */}
      <div className="pt-10 pb-4 px-6 md:px-12 max-w-screen-2xl mx-auto">
        <div className="max-w-2xl mx-auto">
          <h1 className="serif text-5xl text-on-surface font-light mb-2">
            {t('forum.title')}
          </h1>
          <p className="font-body text-secondary leading-relaxed">
            {t('forum.subtitle')}
          </p>
        </div>
      </div>

      <div className="px-6 md:px-12 max-w-screen-2xl mx-auto">
        <div className="max-w-2xl mx-auto">

          {/* Divider */}
          <div className="border-t border-outline-variant/30 mb-8" />

          {/* Compose box */}
          {token ? (
            <form
              onSubmit={handleSubmit}
              className="bg-surface-container-low border border-outline-variant/30 rounded-xl shadow-sm mb-10 p-6"
            >
              <textarea
                id="forum-post-content"
                value={content}
                placeholder={t('forum.share_placeholder')}
                maxLength={MAX_CHARS}
                onChange={(e) => { setContent(e.target.value); setCharCount(e.target.value.length); }}
                rows={4}
                className="w-full resize-none bg-transparent text-on-surface placeholder-outline font-body text-base outline-none border-none leading-relaxed"
              />

              {imagePreview && (
                <div className="relative mt-3 mb-1 rounded-lg overflow-hidden" style={{ maxHeight: 260 }}>
                  <img src={imagePreview} alt="Preview" className="w-full object-cover rounded-lg" style={{ maxHeight: 260 }} />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-black/70 transition-colors"
                    aria-label="Remove image"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-outline-variant/20">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    id="attach-image-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 text-sm font-label font-bold text-outline hover:text-primary transition-colors px-3 py-1.5 rounded-md hover:bg-surface-container"
                  >
                    <span className="material-symbols-outlined text-base" style={{ fontSize: 18 }}>image</span>
                    {t('forum.photo')}
                  </button>
                  <input
                    ref={fileInputRef}
                    id="forum-image-input"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <span className="text-xs text-outline font-body">{charCount}/{MAX_CHARS}</span>
                </div>
                <button
                  type="submit"
                  id="forum-submit-btn"
                  disabled={submitting || (!content.trim() && !imageFile)}
                  className="bg-primary text-on-primary px-6 py-2.5 rounded-md font-label font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <span className="material-symbols-outlined animate-spin text-base">sync</span>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-base">send</span>
                      {t('forum.post')}
                    </>
                  )}
                </button>
              </div>

              {error && (
                <p className="mt-2 text-error text-xs font-body font-semibold">{error}</p>
              )}
            </form>
          ) : (
            <div className="bg-surface-container-low p-10 rounded-xl text-center border-2 border-dashed border-outline-variant/30 mb-10">
              <span className="material-symbols-outlined text-4xl text-outline mb-3 block">lock</span>
              <h3 className="serif text-2xl mb-2 text-on-surface">{t('forum.join')}</h3>
              <p className="text-secondary font-body mb-6">{t('forum.login_to_share')}</p>
              <a
                href="/login"
                className="inline-block bg-primary text-on-primary px-8 py-3 rounded-md font-label font-bold hover:opacity-90 transition-all"
              >
                {t('forum.login_btn')}
              </a>
            </div>
          )}

          {/* Feed */}
          {loading ? (
            <div className="flex flex-col gap-5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="rounded-xl p-6 bg-surface-container-low animate-pulse"
                  style={{ height: 120 }}
                />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-24 border-2 border-dashed border-outline-variant/30 rounded-xl">
              <span className="material-symbols-outlined text-5xl text-outline mb-3 block">chat_bubble_outline</span>
              <h3 className="serif text-2xl text-on-surface mb-2">{t('forum.no_posts')}</h3>
              <p className="text-secondary font-body">{t('forum.be_first')}</p>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              {posts.map((post) => (
                <article
                  key={post.id}
                  id={`post-${post.id}`}
                  className="bg-surface-container-low border border-outline-variant/20 rounded-xl p-5 shadow-sm transition-all duration-300 hover:shadow-md hover:border-outline-variant/50"
                >
                  {/* Author row */}
                  <div 
                    className="flex items-center gap-3 mb-3 cursor-pointer group/author"
                    onClick={() => setSelectedUserId(post.user_id)}
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-on-primary font-bold text-sm flex-shrink-0 font-label group-hover/author:opacity-80 transition-opacity"
                      style={{ background: avatarBg(post.nickname) }}
                    >
                      {post.nickname.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-on-surface text-sm font-label leading-none group-hover/author:text-primary transition-colors">{post.nickname}</p>
                      <p className="text-outline text-xs mt-0.5 font-body">{timeAgo(post.timestamp)}</p>
                    </div>
                  </div>

                  {/* Content */}
                  {post.content && (
                    <p className="text-on-surface font-body text-[15px] leading-relaxed whitespace-pre-wrap mb-3">
                      {post.content}
                    </p>
                  )}

                  {/* Image */}
                  {post.image_url && (
                    <div className="rounded-lg overflow-hidden mt-2" style={{ maxHeight: 400 }}>
                      <img
                        src={`${API}${post.image_url}`}
                        alt="Post attachment"
                        className="w-full object-cover rounded-lg"
                        style={{ maxHeight: 400 }}
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

        </div>
      </div>

      {selectedUserId && (
        <MiniProfile 
          userId={selectedUserId} 
          onClose={() => setSelectedUserId(null)} 
        />
      )}
    </div>
  );
}
