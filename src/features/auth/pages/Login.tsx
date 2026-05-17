import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear state so it doesn't persist on reload
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const formData = new URLSearchParams();
      formData.append('username', email); // OAuth2 expects username field
      formData.append('password', password);

      const response = await fetch(`${import.meta.env.VITE_API_URL}/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || t('auth.login_failed'));
        return;
      }

      localStorage.setItem('token', data.access_token);
      navigate('/');
    } catch (err) {
      setError(t('auth.login_error'));
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6 animate-fade-in">
      <div className="w-full max-w-sm">
        <header className="mb-12 text-center">
          <h1 className="serif text-5xl mb-4 text-on-surface">{t('auth.login_title')}</h1>
          <p className="text-secondary font-body">{t('auth.login_subtitle')}</p>
        </header>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="bg-error-container text-on-error-container p-4 rounded-md text-sm font-bold animate-pulse">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="bg-primary/10 text-primary p-4 rounded-md text-sm font-bold border border-primary/20 animate-fade-in">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                {successMessage}
              </div>
            </div>
          )}
          
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">{t('auth.email_label')}</label>
            <div className="relative flex items-center">
              <input
                type="text"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full bg-[#f6f3f2] p-4 pr-12 rounded-sm border-2 border-transparent focus:border-primary/20 transition-all outline-none font-body text-on-surface placeholder:text-outline/40"
                placeholder={t('auth.email_placeholder')}
              />
              <span className="material-symbols-outlined absolute right-4 text-outline/40">email</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">{t('auth.password_label')}</label>
            <div className="relative flex items-center">
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full bg-[#f6f3f2] p-4 pr-12 rounded-sm border-2 border-transparent focus:border-primary/20 transition-all outline-none font-body text-on-surface"
                placeholder="••••••••"
              />
              <span className="material-symbols-outlined absolute right-4 text-outline/40">lock</span>
            </div>
          </div>

          <div className="pt-4 space-y-6">
            <button 
              type="submit" 
              className="w-full bg-primary text-on-primary py-4 font-bold uppercase tracking-[0.2em] text-sm hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-primary/10"
            >
              {t('auth.sign_in')}
            </button>

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-outline-variant/30"></div>
              <span className="absolute bg-surface px-4 text-[10px] font-bold uppercase tracking-widest text-outline/50">{t('auth.or')}</span>
            </div>

            <Link 
              to="/register" 
              className="block w-full text-center border-2 border-surface-container-highest text-on-surface py-4 font-bold uppercase tracking-[0.2em] text-sm hover:bg-surface-container-low transition-all active:scale-[0.98]"
            >
              {t('auth.create_account')}
            </Link>
          </div>
        </form>

        <div className="mt-12 text-center px-8">
           <Link to="/" className="text-xs font-bold uppercase tracking-widest text-outline hover:text-primary transition-colors">
              {t('auth.return_gallery')}
           </Link>
        </div>
      </div>
    </div>
  );

}
