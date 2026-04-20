import { useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { useForm } from 'react-hook-form';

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

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const {
    register: registerCode,
    handleSubmit: handleSubmitCode,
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
        setServerError(data.detail || 'Registration failed');
        return;
      }

      setPendingEmail(formData.email);
      setStep('verify');
    } catch (err) {
      setServerError('An error occurred during registration.');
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
        setServerError(data.detail || 'Verification failed');
        return;
      }

      navigate('/login');
    } catch (err) {
      setServerError('An error occurred during verification.');
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        {step === 'register' ? (
          <>
            <header className="mb-12 text-center">
              <h1 className="serif text-5xl mb-4 text-on-surface leading-tight">Create an Account</h1>
              <p className="text-secondary font-body px-4">Join our community to curate your digital literary legacy.</p>
            </header>

            <form onSubmit={handleSubmit(handleRegister)} className="space-y-6">
              {serverError && (
                <div className="bg-error-container text-on-error-container p-4 rounded-md text-sm font-bold animate-pulse">
                  {serverError}
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">Nickname</label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    {...registerField('nickname', { required: 'Nickname is required' })}
                    className={`w-full bg-[#f6f3f2] p-4 pr-12 rounded-sm border-2 transition-all outline-none font-body text-on-surface placeholder:text-outline/40 ${errors.nickname ? 'border-error/50 focus:border-error' : 'border-transparent focus:border-primary/20'}`}
                    placeholder="Your curator handle"
                  />
                  <span className="material-symbols-outlined absolute right-4 text-outline/40">person</span>
                </div>
                {errors.nickname && (
                  <div className="text-[10px] text-error font-bold uppercase tracking-wider ml-1 mt-1">{errors.nickname.message as string}</div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">Email Address</label>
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
                    placeholder="name@gmail.com"
                  />
                  <span className="material-symbols-outlined absolute right-4 text-outline/40">email</span>
                </div>
                {errors.email && (
                  <div className="text-[10px] text-error font-bold uppercase tracking-wider ml-1 mt-1">{errors.email.message as string}</div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">Password</label>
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
                  Register
                </button>

                <div className="relative flex items-center justify-center">
                  <div className="w-full border-t border-outline-variant/30"></div>
                  <span className="absolute bg-surface px-4 text-[10px] font-bold uppercase tracking-widest text-outline/50">OR</span>
                </div>

                <Link 
                  to="/login" 
                  className="block w-full text-center border-2 border-surface-container-highest text-on-surface py-4 font-bold uppercase tracking-[0.2em] text-sm hover:bg-surface-container-low transition-all active:scale-[0.98]"
                >
                  Go to Login
                </Link>
              </div>
            </form>
          </>
        ) : (
          <>
            <header className="mb-12 text-center">
              <h1 className="serif text-5xl mb-4 text-on-surface leading-tight">Verify Identity</h1>
              <p className="text-secondary font-body px-4 text-sm">
                A 5-digit code was sent to <strong className="text-on-surface">{pendingEmail}</strong>.
              </p>
            </header>

            <form onSubmit={handleSubmitCode(handleVerify)} className="space-y-6">
              {serverError && (
                <div className="bg-error-container text-on-error-container p-4 rounded-md text-sm font-bold animate-pulse">
                  {serverError}
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-outline ml-1">Verification Code</label>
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
                  Verify &amp; Create Account
                </button>

                <div className="relative flex items-center justify-center">
                  <div className="w-full border-t border-outline-variant/30"></div>
                  <span className="absolute bg-surface px-4 text-[10px] font-bold uppercase tracking-widest text-outline/50">OR</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setStep('register');
                    setServerError('');
                  }}
                  className="block w-full text-center border-2 border-surface-container-highest text-on-surface py-4 font-bold uppercase tracking-[0.2em] text-sm hover:bg-surface-container-low transition-all active:scale-[0.98]"
                >
                  Go Back
                </button>
              </div>
            </form>
          </>
        )}

        <div className="mt-12 text-center px-8">
           <Link to="/" className="text-xs font-bold uppercase tracking-widest text-outline hover:text-primary transition-colors">
              Return to Gallery
           </Link>
        </div>
      </div>
    </div>
  );
}
