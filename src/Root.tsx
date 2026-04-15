import React, { useEffect, useState } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router";

interface User {
  nickname: string;
  email: string;
}

export default function Root() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.title = "Smartshelf";
    
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    const fetchUserProfile = async () => {
      try {
        const response = await fetch('http://localhost:8000/users/me/', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setUser(data);
        } else {
          localStorage.removeItem('token');
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    navigate('/');
  };

  const showWipAlert = (feature: string) => {
    alert(`${feature} is currently under construction (Work in Progress).`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="serif text-4xl text-primary animate-pulse">Smartshelf</div>
      </div>
    );
  }

  const isHomePage = location.pathname === "/";

  const LoginRequiredMessage = ({ section }: { section: string }) => (
    <div className="bg-surface-container-low p-12 rounded-xl text-center border-2 border-dashed border-outline-variant/30">
      <span className="material-symbols-outlined text-4xl text-outline mb-4">lock</span>
      <h3 className="serif text-2xl mb-2 text-on-surface">Experience {section}</h3>
      <p className="text-secondary font-body mb-6">Join our community to unlock personalized literary journeys and connect with fellow curators.</p>
      <Link to="/login" className="inline-block bg-primary text-on-primary px-8 py-3 rounded-md font-label font-bold hover:opacity-90 transition-all">
        Login to SmartShelf
      </Link>
    </div>
  );

  return (
    <div className="bg-surface text-on-surface selection:bg-primary-container selection:text-on-primary-container min-h-screen">
      {/* Shared Component: TopNavBar */}
      <header className="fixed top-0 w-full z-50 bg-white border-b border-gray-100 shadow-[0_1px_3px_rgb(0,0,0,0.05)]">
        <div className="flex justify-between items-center px-12 py-5 w-full max-w-screen-2xl mx-auto">
          <Link to="/" className="text-2xl font-serif text-on-surface font-['Newsreader'] tracking-wide">
            Smartshelf
          </Link>
          <nav className="hidden md:flex items-center space-x-12">
            <Link to="/" className={`${isHomePage ? 'text-primary border-b-2 border-primary pb-1 font-bold' : 'text-gray-400 hover:text-primary'} transition-all duration-300 font-['Manrope']`}>
              Library
            </Link>
            {user && (
              <>
                <button onClick={() => showWipAlert('Friends Gallery')} className="text-gray-400 font-['Manrope'] hover:text-primary transition-colors duration-300">
                  Friends
                </button>
                <Link to="/dashboard" className="font-['Manrope'] transition-all duration-300 bg-primary text-white px-7 py-2.5 rounded-md font-bold hover:opacity-90 transition-all">
                  Admin Panel
                </Link>
              </>
            )}
          </nav>
          <div className="flex items-center space-x-8">
            <button 
              onClick={() => {
                if (user) {
                  showWipAlert('Account Settings');
                } else {
                  navigate('/login');
                }
              }}
              className="material-symbols-outlined hover:scale-95 active:opacity-80 transition-all text-primary"
            >
              account_circle
            </button>
            {user && (
              <button 
                onClick={handleLogout}
                className="material-symbols-outlined hover:scale-95 active:opacity-80 transition-all text-primary"
              >
                logout
              </button>
            )}
          </div>
        </div>
      </header>

      {isHomePage ? (
        <main className="pt-32 pb-24 px-6 md:px-12 max-w-screen-2xl mx-auto">
          {/* Hero Section */}
          <section className="mb-24">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 pr-12">
                <h1 className="serif text-5xl md:text-7xl font-light text-on-surface leading-tight mb-8">
                  Curating your digital <span className="italic text-primary">literary legacy</span>.
                </h1>
                <p className="font-body text-lg text-secondary max-w-lg mb-10 leading-relaxed">
                  {user ? `Welcome back, ${user.nickname}. Your sanctuary of thought and narrative awaits your discovery today.` : "Welcome to Smartshelf. Your sanctuary of thought and narrative awaits your discovery today."}
                </p>
                <div className="flex items-center space-x-4">
                  <button className="bg-gradient-to-br from-primary to-primary-container text-on-primary px-8 py-4 rounded-md font-label font-bold tracking-wide hover:opacity-90 transition-all">
                    Continue Reading
                  </button>
                  <button className="text-primary font-label font-bold px-6 py-4 hover:bg-surface-container-low transition-colors rounded-md">
                    View Stats
                  </button>
                </div>
              </div>
              <div className="md:col-span-5 relative">
                <div className="aspect-[4/3] rounded-xl overflow-hidden shadow-2xl">
                  <img 
                    className="w-full h-full object-cover" 
                    alt="Striking minimalist book cover for 'The Architecture of Stillness' with elegant typography" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJLSxyNbu_wBgfI4_TkZXKyUe6fl6wLu1nQpK_2i6-LpkAFWnL3dwgOEbtgCw1XdCrywR0YJcshMiAl3UVmRgyWclzVYjaLfUrEbCRxjm2-SXK4aDXnnVs7igh37LR7QjA4cTLuSPU_UyGFUPK2oaxzomda8c1CY4JC-dN7n98bBVGlwKzRfRrbwmisn5uww7KxJQ6QNKOtKH994BqhwhVnpbX8YS4VMlMYVgqTzs85PIiFiqAS3DXcN97NcyXDj22IvpyMOZ5tcw" 
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 bg-surface-container-lowest p-6 rounded-md shadow-lg max-w-[200px]">
                  <span className="block text-primary text-xs font-bold uppercase tracking-widest mb-2">Editor's Pick</span>
                  <p className="serif text-lg leading-snug">The Architecture of Stillness</p>
                </div>
              </div>
            </div>
          </section>

          {/* The Exhibition (For You Carousel) */}
          <section className="mb-24">
            <div className="flex justify-between items-end mb-12">
              <div>
                <h2 className="serif text-4xl mb-2 text-on-surface">The Exhibition</h2>
                <p className="text-secondary font-body">Specially curated selections based on your recent journey.</p>
              </div>
              <button className="group flex items-center space-x-2 text-primary font-bold">
                <span className="font-label">Explore the Gallery</span>
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </button>
            </div>
            
            {!user ? (
              <LoginRequiredMessage section="The Exhibition" />
            ) : (
              <div className="flex space-x-8 overflow-x-auto pb-12 snap-x no-scrollbar">
                {/* Gallery Card 1 */}
                <div className="flex-none w-72 snap-start group">
                  <div className="relative bg-surface-container-low p-6 rounded-md transition-all duration-500 hover:-translate-y-2">
                    <div className="aspect-[2/3] mb-6 overflow-hidden shadow-xl rounded-sm">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Book cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCjYJsc11y8DVo9MlF_IBbMr0bNYedwoLA_oWgRyRi2PWbm0mjj0a5nPwAIcNYCkpQIJ196ePhuOWL1q_fDXsJj_CssFRSSlyPaMWcIId8FDWQeDLwUnXkbOWHdHhOWmHm6Od1GmNUVPz-g6-bnkWPM6xTrBNEZG8YIvGpSNeqj2tBTuOPxUiqatJXAwDQePs4u4YYDVKMnP1dUbkT167kmTyoE4pccV1uLk107kcDxWew3Y_uJuh-xPzRUiFRwshqJ8p2wXL6rA28" />
                    </div>
                    <h3 className="serif text-xl mb-1 text-on-surface">Echoes of Time</h3>
                    <p className="text-secondary text-sm font-body">Julian Thorne</p>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex space-x-1">
                        <span className="material-symbols-outlined text-primary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                        <span className="material-symbols-outlined text-primary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                        <span className="material-symbols-outlined text-primary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                      </div>
                      <span className="text-[10px] uppercase tracking-tighter text-outline">Historical</span>
                    </div>
                  </div>
                </div>
                {/* Gallery Card 2 */}
                <div className="flex-none w-72 snap-start group">
                  <div className="relative bg-surface-container-low p-6 rounded-md transition-all duration-500 hover:-translate-y-2">
                    <div className="aspect-[2/3] mb-6 overflow-hidden shadow-xl rounded-sm">
                      <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Book cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRTOY2xr3gqmTJZ9_VnwwX5NLab0vxeoHMc2-f0DCrMtRYfVFI4QK6O4h_pkpgi4H-QKxpNUYSPqvCpGR-DHDxqy8cpUvZw6K0esBxQRCGBJP67BNv4l8Nnku8pZmvqOj5uETwrdbvtUCYvX-pU9VFQ780IRnTB9YPZWS5SbLXxFzjlk1YMszk38J0yNtdJYuBJPSpn3nPdpIweX-1BLdMOKITe-zJt10xDrsRSgK1bbd5pNyK5n2KXvGK8O8LuqojUSJUaIExQ3Q" />
                    </div>
                    <h3 className="serif text-xl mb-1 text-on-surface">The Silent Archive</h3>
                    <p className="text-secondary text-sm font-body">Elena Vance</p>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex space-x-1">
                        <span className="material-symbols-outlined text-primary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                        <span className="material-symbols-outlined text-primary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                        <span className="material-symbols-outlined text-primary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                        <span className="material-symbols-outlined text-primary text-sm" style={{fontVariationSettings: "'FILL' 1"}}>star</span>
                      </div>
                      <span className="text-[10px] uppercase tracking-tighter text-outline">Mystery</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* The Curators Section (Expanded) */}
          <section className="mb-24">
            <div className="flex justify-between items-end mb-8">
              <h2 className="serif text-3xl text-on-surface">The Curators <span className="text-xs italic text-secondary ml-4">(Work in Progress)</span></h2>
              <button 
                onClick={() => showWipAlert('Friends Gallery')}
                className="group flex items-center space-x-2 text-primary font-bold"
              >
                <span className="font-label">View All Friends</span>
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </button>
            </div>
            
            {!user ? (
              <LoginRequiredMessage section="The Curators" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Curator 1 */}
                <div className="flex items-center p-4 bg-surface-container-low rounded-md hover:bg-surface-container-high transition-colors">
                  <div className="relative mr-4">
                    <img className="w-14 h-14 rounded-full object-cover grayscale hover:grayscale-0 transition-all" alt="Curator" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCePIqr_9YWvBmWdbjNuqMHbbtDz-N3L5cMvMuntCyrHlr-jtfLCfESYX5w4SxiGbrn3qph8ptuAPM_AvlQdFcHEy4GXrVYopQ5BKBCY6lA8Upd4LOige6hom2VxVmOwBZMF4ubUrapbWad7gj-IMCA2A-q-MY4f769z7Lc9PMDvOrfcbjpnVM_B3s3CCFVkab92itXIaeJpqFc8BJGaTApyaR4887YOH-5aa0BCE5oadnw9XVI6dTuQ7A6MFxu2huVh3skQyXj2IQ" />
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-surface-container-low rounded-full"></span>
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-on-surface">Clara Schmidt</p>
                    <p className="text-xs text-secondary italic">Reading: 'The Midnight Library'</p>
                  </div>
                  <button className="material-symbols-outlined text-outline hover:text-primary">forum</button>
                </div>
                {/* Curator 2 */}
                <div className="flex items-center p-4 bg-surface-container-low rounded-md hover:bg-surface-container-high transition-colors">
                  <div className="relative mr-4">
                    <img className="w-14 h-14 rounded-full object-cover grayscale hover:grayscale-0 transition-all" alt="Curator" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA37KjoGvNZrRtrHhVSQqi2Z7qrbGXzcQezigNLJxbaoQZO7_461-_ehmV11q8dA8Op1eKlxgHK3nNRd_QQ2g3pEzd9piyKrlQDmQnQe0Ti6WFySLAWAAS1nGhOLbzBclHFzuc51-ikcFNn9E_GYrOCXkx5XpAbnvIvrnhKZYhRPSvg-Ztd5hadH001sWUbDluHAvyzoDcNVoK_gp0ImKWEBtwMnKqXkHcV7miPLNFVADrpK96o-C0pC5PdllnApqoLVH51Y2TUusA" />
                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-surface-container-low rounded-full"></span>
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-on-surface">Julian Rossi</p>
                    <p className="text-xs text-secondary italic">Finished: 'Meditations'</p>
                  </div>
                  <button className="material-symbols-outlined text-outline hover:text-primary">forum</button>
                </div>
              </div>
            )}
          </section>

          {/* Reading Progress Bar */}
          {user ? (
            <div className="bg-surface-container-low p-8 rounded-xl flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="w-16 h-24 bg-surface-container-highest rounded-sm overflow-hidden shadow-md flex-none">
                  <img className="w-full h-full object-cover" alt="Currently Reading Book" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBVEJDN0piOnOWI9JrBQbtRRGFgiYj2qx0bMrhNEQOqbNpLBHp0sC8M5C5QUy6M-YkFlklNCNH6avYm74imudEo4Rlg1NPz1Clk1phg7mAmQjAbOQtFKPNjpHSFx0JMXLo-HFG-mQLPJqwen3l74in7UT2CkNsEisqAy_Ln-dj3214lf_BoXmsdSmFJeW9dxz_lVksyqNESsXtF4T35x2CZhbyFLEEO7X2uNVhRLLAiw82ock3lZkjQoQzS20ZmhvsmE6Q9hGbrZ4g" />
                </div>
                <div>
                  <p className="text-xs text-primary font-bold uppercase tracking-widest">Currently Reading</p>
                  <h4 className="serif text-2xl text-on-surface">The Glass Bead Game</h4>
                  <p className="text-sm text-secondary">Hermann Hesse — Chapter 14</p>
                </div>
              </div>
              <div className="flex-1 max-w-md mx-12 hidden md:block">
                <div className="flex justify-between text-xs text-outline mb-2 font-bold">
                  <span>Page 428</span>
                  <span>78%</span>
                </div>
                <div className="h-2 w-full bg-surface-container-highest rounded-full">
                  <div className="h-full bg-primary rounded-full relative" style={{width: "78%"}}>
                    <div className="absolute -right-1 -top-1 w-4 h-4 bg-primary border-2 border-surface-bright rounded-full"></div>
                  </div>
                </div>
              </div>
              <button className="bg-surface-container-highest p-4 rounded-full flex items-center justify-center hover:bg-primary-container transition-colors">
                <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>play_arrow</span>
              </button>
            </div>
          ) : (
            <LoginRequiredMessage section="Your Current Reading" />
          )}

          <footer className="py-24 border-t border-outline-variant/10 text-center">
            <p className="serif text-xl text-on-surface-variant">The Library Gallery</p>
            <p className="text-xs text-outline mt-2 font-body tracking-wider uppercase">Established MMXXIV • Smartshelf Ecosystem</p>
          </footer>
        </main>
      ) : (
        <main className="pt-32">
          <Outlet />
        </main>
      )}
    </div>
  );
}
