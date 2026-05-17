import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

type RegisterFormData = {
  nickname: string;
  email: string;
  password: string;
};

type VerifyFormData = {
  code: string;
};

export default function Register() {
  const [serverError, setServerError] = useState('');
  const [step, setStep] = useState<'register' | 'verify'>('register');
  const [pendingEmail, setPendingEmail] = useState('');
  const navigate = useNavigate();
  const { t } = useTranslation();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const {
    register: registerCode,
    handleSubmit: handleSubmitCode,
    reset: resetCode,
    formState: { errors: codeErrors },
  } = useForm<VerifyFormData>();

  // Step 1: request registration (sends verification code)
  const handleRegister = async (formData: RegisterFormData) => {
    setServerError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/register/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setServerError(data.detail || t('auth.reg_failed'));
        return;
      }

      setPendingEmail(formData.email);
      resetCode({ code: '' });
      setStep('verify');
    } catch (err) {
      setServerError(t('auth.reg_error'));
    }
  };

  // Step 2: verify the code and finalize account creation
  const handleVerify = async (formData: VerifyFormData) => {
    setServerError('');
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/register/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, code: formData.code }),
      });

      const data = await response.json();

      if (!response.ok) {
        setServerError(data.detail || t('auth.ver_failed'));
        return;
      }

      navigate('/login', { state: { message: t('auth.ver_success') } });
    } catch (err) {
      setServerError(t('auth.ver_error'));
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6 py-12 animate-fade-in">
      <div className="w-full max-w-sm">
        {step === 'register' ? (
          <div key="register-step">
            <header className="mb-12 text-center">
              <h1 className="serif text-5xl mb-4 text-on-surface leading-tight">{t('auth.register_title')}</h1>
              <p className="text-secondary font-body px-4">{t('auth.register_subtitle')}</p>
            </header>

            <form onSubmit={handleSubmit(handleRegister)} className="space-y-6" autoComplete="off">
              {serverError && (
                <div className="bg-error-container text-on-error-container p-4 rounded-md text-sm font-bold animate-pulse">
                  {serverError}
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">{t('auth.nickname_label')}</label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    {...registerField('nickname', { required: 'Nickname is required' })}
                    className={`w-full bg-[#f6f3f2] p-4 pr-12 rounded-sm border-2 transition-all outline-none font-body text-on-surface placeholder:text-outline/40 ${errors.nickname ? 'border-error/50 focus:border-error' : 'border-transparent focus:border-primary/20'}`}
                    placeholder={t('auth.nickname_placeholder')}
                  />
                  <span className="material-symbols-outlined absolute right-4 text-outline/40">person</span>
                </div>
                {errors.nickname && (
                  <div className="text-[10px] text-error font-bold uppercase tracking-wider ml-1 mt-1">{errors.nickname.message as string}</div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">{t('auth.email_label')}</label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    {...registerField('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@gmail\.com$/i,
                        message: 'Only Gmail addresses are allowed',
                      },
                    })}
                    className={`w-full bg-[#f6f3f2] p-4 pr-12 rounded-sm border-2 transition-all outline-none font-body text-on-surface placeholder:text-outline/40 ${errors.email ? 'border-error/50 focus:border-error' : 'border-transparent focus:border-primary/20'}`}
                    placeholder={t('auth.email_placeholder')}
                  />
                  <span className="material-symbols-outlined absolute right-4 text-outline/40">email</span>
                </div>
                {errors.email && (
                  <div className="text-[10px] text-error font-bold uppercase tracking-wider ml-1 mt-1">{errors.email.message as string}</div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">{t('auth.password_label')}</label>
                <div className="relative flex items-center">
                  <input
                    type="password"
                    {...registerField('password', { required: 'Password is required' })}
                    className={`w-full bg-[#f6f3f2] p-4 pr-12 rounded-sm border-2 transition-all outline-none font-body text-on-surface ${errors.password ? 'border-error/50 focus:border-error' : 'border-transparent focus:border-primary/20'}`}
                    placeholder="••••••••"
                  />
                  <span className="material-symbols-outlined absolute right-4 text-outline/40">lock</span>
                </div>
                {errors.password && (
                  <div className="text-[10px] text-error font-bold uppercase tracking-wider ml-1 mt-1">{errors.password.message as string}</div>
                )}
              </div>

              <div className="pt-4 space-y-6">
                <button 
                  type="submit" 
                  className="w-full bg-primary text-on-primary py-4 font-bold uppercase tracking-[0.2em] text-sm hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-primary/10"
                >
                  {t('auth.register_btn')}
                </button>

                <div className="relative flex items-center justify-center">
                  <div className="w-full border-t border-outline-variant/30"></div>
                  <span className="absolute bg-surface px-4 text-[10px] font-bold uppercase tracking-widest text-outline/50">{t('auth.or')}</span>
                </div>

                <Link 
                  to="/login" 
                  className="block w-full text-center border-2 border-surface-container-highest text-on-surface py-4 font-bold uppercase tracking-[0.2em] text-sm hover:bg-surface-container-low transition-all active:scale-[0.98]"
                >
                  {t('auth.go_login')}
                </Link>
              </div>
            </form>
          </div>
        ) : (
          <div key="verify-step">
            <header className="mb-12 text-center">
              <h1 className="serif text-5xl mb-4 text-on-surface leading-tight">{t('auth.verify_title')}</h1>
              <p className="text-secondary font-body px-4 text-sm">
                {t('auth.verify_subtitle')} <strong className="text-on-surface">{pendingEmail}</strong>.
              </p>
            </header>

            <form onSubmit={handleSubmitCode(handleVerify)} className="space-y-6" autoComplete="off">
              {serverError && (
                <div className="bg-error-container text-on-error-container p-4 rounded-md text-sm font-bold animate-pulse">
                  {serverError}
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">{t('auth.verify_code_label')}</label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    maxLength={5}
                    placeholder="12345"
                    {...registerCode('code', {
                      required: 'Code is required',
                      pattern: {
                        value: /^\d{5}$/,
                        message: 'Code must be exactly 5 digits',
                      },
                    })}
                    autoComplete="one-time-code"
                    className={`w-full bg-[#f6f3f2] p-4 pr-12 rounded-sm border-2 transition-all outline-none font-body text-on-surface text-center tracking-[0.5em] text-2xl ${codeErrors.code ? 'border-error/50 focus:border-error' : 'border-transparent focus:border-primary/20'}`}
                  />
                  <span className="material-symbols-outlined absolute right-4 text-outline/40">shield</span>
                </div>
                {codeErrors.code && (
                  <div className="text-[10px] text-error font-bold uppercase tracking-wider ml-1 mt-1 text-center">{codeErrors.code.message as string}</div>
                )}
              </div>

              <div className="pt-4 space-y-6">
                <button 
                  type="submit" 
                  className="w-full bg-primary text-on-primary py-4 font-bold uppercase tracking-[0.2em] text-sm hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-primary/10"
                >
                  {t('auth.verify_btn')}
                </button>

                <div className="relative flex items-center justify-center">
                  <div className="w-full border-t border-outline-variant/30"></div>
                  <span className="absolute bg-surface px-4 text-[10px] font-bold uppercase tracking-widest text-outline/50">{t('auth.or')}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setStep('register');
                    setServerError('');
                  }}
                  className="block w-full text-center border-2 border-surface-container-highest text-on-surface py-4 font-bold uppercase tracking-[0.2em] text-sm hover:bg-surface-container-low transition-all active:scale-[0.98]"
                >
                  {t('auth.go_back')}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="mt-12 text-center px-8">
           <Link to="/" className="text-xs font-bold uppercase tracking-widest text-outline hover:text-primary transition-colors">
              {t('auth.return_gallery')}
           </Link>
        </div>
      </div>
    </div>
  );
}
