import { useEffect, useState, useRef } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router";
import { fetchWikipediaContent } from "../../../utils/bookUtils";

interface User {
  nickname: string;
  email: string;
}

export default function Root() {
  const [user, setUser] = useState<User | null>(null);
  const [lastBook, setLastBook] = useState<any>(null);
  const [recommendedBooks, setRecommendedBooks] = useState<any[]>([]);
  const [selectedExhibitionBook, setSelectedExhibitionBook] = useState<any>(null);
  const [isAddingBook, setIsAddingBook] = useState(false);
  const [hasFetchedRecommendations, setHasFetchedRecommendations] = useState(false);
  const [loading, setLoading] = useState(true);
  const galleryRef = useRef<HTMLDivElement>(null);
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
        const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me/`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setUser(data);
          
          const booksRes = await fetch(`${import.meta.env.VITE_API_URL}/books/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (booksRes.ok) {
            const books = await booksRes.json();
            if (books.length > 0) {
              const lastId = localStorage.getItem('lastOpenBookId');
              const toShow = books.find((b: any) => b.id === lastId) || books[0];
              setLastBook(toShow);
            }
          }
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

  useEffect(() => {
    if (!user || hasFetchedRecommendations) return;
    const fetchRecommendations = async () => {
      let query = "subject:fiction";
      if (lastBook && lastBook.title) {
        query = `intitle:${encodeURIComponent(lastBook.title.split(' ')[0])}`;
      }
      try {
        const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${query}&maxResults=9`);
        const data = await res.json();
        if (data.items) {
          const formatted = data.items.map((item: any) => ({
            id: crypto.randomUUID(),
            apiId: item.id,
            isbn: item.volumeInfo.industryIdentifiers?.[0]?.identifier || "",
            title: item.volumeInfo.title || "Unknown Title",
            authors: item.volumeInfo.authors?.join(", ") || "Unknown Author",
            description: item.volumeInfo.description || "No description available.",
            coverUrl: item.volumeInfo.imageLinks?.thumbnail?.replace("http:", "https:") || ""
          }));
          setRecommendedBooks(formatted);
          setHasFetchedRecommendations(true);
        }
      } catch (e) {
        console.error("Failed to fetch recommendations", e);
      }
    };
    // Let the main info load first
    const timer = setTimeout(() => {
      fetchRecommendations();
    }, 500);
    return () => clearTimeout(timer);
  }, [user, lastBook, hasFetchedRecommendations]);

  const scrollGallery = (direction: 'left' | 'right') => {
    if (galleryRef.current) {
      const scrollAmount = 600;
      galleryRef.current.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
    }
  };

  const handleAddToLibrary = async () => {
    if (!selectedExhibitionBook) return;
    setIsAddingBook(true);
    const token = localStorage.getItem('token');
    
    const content = await fetchWikipediaContent(selectedExhibitionBook.title, selectedExhibitionBook.description);
    
    const newBook = {
      id: crypto.randomUUID(),
      isbn: selectedExhibitionBook.isbn,
      title: selectedExhibitionBook.title,
      coverUrl: selectedExhibitionBook.coverUrl,
      description: selectedExhibitionBook.description,
      content: content
    };

    try {
      const resp = await fetch(`${import.meta.env.VITE_API_URL}/books/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(newBook)
      });
      if (resp.ok) {
         alert(`Added "${selectedExhibitionBook.title}" to your library!`);
         setSelectedExhibitionBook(null);
      } else {
         alert("Failed to save the book.");
      }
    } catch (e) {
      console.error(e);
      alert("Failed to add book.");
    } finally {
      setIsAddingBook(false);
    }
  };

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
  const isLibraryPage = location.pathname.startsWith("/library") || location.pathname.startsWith("/read");
  const isForumPage = location.pathname === "/forum";
  const isFriendsPage = location.pathname === "/friends";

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
              Main
            </Link>
            <Link to="/library" className={`${isLibraryPage ? 'text-primary border-b-2 border-primary pb-1 font-bold' : 'text-gray-400 hover:text-primary'} transition-all duration-300 font-['Manrope']`}>
              Library
            </Link>
            <Link to="/forum" className={`${isForumPage ? 'text-primary border-b-2 border-primary pb-1 font-bold' : 'text-gray-400 hover:text-primary'} transition-all duration-300 font-['Manrope']`}>
              Forum
            </Link>
            {user && (
              <>
                <Link to="/friends" className={`${isFriendsPage ? 'text-primary border-b-2 border-primary pb-1 font-bold' : 'text-gray-400 hover:text-primary'} font-['Manrope'] transition-colors duration-300`}>
                  Friends
                </Link>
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
                  <Link to="/library" className="inline-block bg-gradient-to-br from-primary to-primary-container text-on-primary px-8 py-4 rounded-md font-label font-bold tracking-wide hover:opacity-90 transition-all">
                    Continue Reading
                  </Link>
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
              <div className="flex items-center space-x-4">
                 <div className="flex space-x-2">
                   <button onClick={() => scrollGallery('left')} className="p-2 border border-outline-variant/50 text-outline hover:text-primary rounded-full hover:bg-surface-container transition-colors flex items-center justify-center">
                     <span className="material-symbols-outlined">chevron_left</span>
                   </button>
                   <button onClick={() => scrollGallery('right')} className="p-2 border border-outline-variant/50 text-outline hover:text-primary rounded-full hover:bg-surface-container transition-colors flex items-center justify-center">
                     <span className="material-symbols-outlined">chevron_right</span>
                   </button>
                 </div>
                 <button className="group hidden md:flex items-center space-x-2 text-primary font-bold pl-4 border-l border-outline-variant/30">
                   <span className="font-label">Explore the Gallery</span>
                   <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                 </button>
              </div>
            </div>
            
            {!user ? (
              <LoginRequiredMessage section="The Exhibition" />
            ) : recommendedBooks.length === 0 ? (
              <div className="flex space-x-8 overflow-x-auto pb-12 snap-x no-scrollbar">
                 <div className="text-secondary italic">Curating your exhibition...</div>
              </div>
            ) : (
              <div ref={galleryRef} className="flex space-x-8 overflow-x-auto pb-12 snap-x no-scrollbar scroll-smooth">
                {recommendedBooks.map((rec) => (
                  <div key={rec.id} className="flex-none w-72 snap-start group cursor-pointer" onClick={() => setSelectedExhibitionBook(rec)}>
                    <div className="relative bg-surface-container-low p-6 rounded-md transition-all duration-500 hover:-translate-y-2">
                      <div className="aspect-[2/3] mb-6 overflow-hidden shadow-xl rounded-sm">
                        {rec.coverUrl ? (
                          <img className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt={`Cover for ${rec.title}`} src={rec.coverUrl} />
                        ) : (
                          <div className="w-full h-full bg-surface-container-highest flex items-center justify-center text-outline">
                            <span className="material-symbols-outlined text-4xl">book</span>
                          </div>
                        )}
                      </div>
                      <h3 className="serif text-xl mb-1 text-on-surface line-clamp-1" title={rec.title}>{rec.title}</h3>
                      <p className="text-secondary text-sm font-body line-clamp-1">{rec.authors}</p>
                    </div>
                  </div>
                ))}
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
            lastBook ? (
              <div className="bg-surface-container-low p-8 rounded-xl flex flex-col md:flex-row md:items-center justify-between shadow-sm border border-outline-variant/30">
                <div className="flex items-center space-x-6 mb-6 md:mb-0">
                  <div className="w-16 h-24 bg-surface-container-highest rounded-sm overflow-hidden shadow-md flex-none">
                    {lastBook.coverUrl ? (
                      <img className="w-full h-full object-cover" alt={`Cover of ${lastBook.title}`} src={lastBook.coverUrl} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-outline">
                         <span className="material-symbols-outlined">book</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-primary font-bold uppercase tracking-widest mb-1">Currently Reading</p>
                    <h4 className="serif text-2xl text-on-surface mb-1" title={lastBook.title}>
                      {lastBook.title.length > 35 ? lastBook.title.substring(0, 35) + '...' : lastBook.title}
                    </h4>
                    <p className="text-sm text-secondary">
                      {lastBook.isbn ? `ISBN: ${lastBook.isbn}` : "No ISBN available"}
                    </p>
                  </div>
                </div>
                
                <div className="flex-1 max-w-md mx-0 md:mx-12 mb-6 md:mb-0">
                  <div className="flex justify-between text-xs text-outline mb-2 font-bold">
                    <span>Page {lastBook.current_page || 1}</span>
                    <span>{Math.round(((lastBook.current_page || 1) / Math.max(1, Math.ceil((lastBook.content || "").length / 1200))) * 100)}%</span>
                  </div>
                  <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full relative transition-all duration-1000" style={{width: `${Math.min(100, Math.round(((lastBook.current_page || 1) / Math.max(1, Math.ceil((lastBook.content || "").length / 1200))) * 100))}%`}}>
                    </div>
                  </div>
                </div>
                
                <Link to={`/read/${lastBook.id}`} className="bg-primary text-on-primary py-3 px-8 rounded-full font-label font-bold flex items-center justify-center hover:opacity-90 transition-all shadow-md mt-4 md:mt-0 self-start md:self-auto">
                  <span className="mr-2">Continue</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            ) : (
              <div className="text-center py-12 border-2 border-dashed border-outline-variant/30 rounded-xl">
                <span className="material-symbols-outlined text-4xl text-outline mb-3">auto_stories</span>
                <h3 className="serif text-xl mb-2 text-on-surface">No books in progress</h3>
                <p className="text-secondary font-body mb-6">Head over to your library to start your first reading journey.</p>
                <Link to="/library" className="inline-block bg-surface-container-high text-primary px-6 py-2 rounded-md font-label font-bold hover:bg-surface-container-highest transition-colors">
                  Go to Library
                </Link>
              </div>
            )
          ) : (
            <LoginRequiredMessage section="Your Current Reading" />
          )}

          <footer className="py-24 border-t border-outline-variant/10 text-center">
            <p className="serif text-xl text-on-surface-variant">The Library Gallery</p>
            <p className="text-xs text-outline mt-2 font-body tracking-wider uppercase">Established MMXXIV • Smartshelf Ecosystem</p>
          </footer>

          {/* Exhibition Modal */}
          {selectedExhibitionBook && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div onClick={(e) => e.stopPropagation()} className="bg-surface w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]">
                <div className="md:w-2/5 p-8 flex flex-col items-center justify-center border-r border-outline-variant/20 bg-surface-container-lowest">
                   {selectedExhibitionBook.coverUrl ? (
                      <img className="w-full max-w-[200px] aspect-[2/3] object-cover shadow-2xl rounded-md mb-6" src={selectedExhibitionBook.coverUrl} />
                   ) : (
                      <div className="w-full max-w-[200px] aspect-[2/3] bg-surface-container flex items-center justify-center shadow-2xl rounded-md mb-6">
                        <span className="material-symbols-outlined text-5xl text-outline">book_4</span>
                      </div>
                   )}
                   <p className="text-secondary font-bold text-center uppercase tracking-widest text-xs">Author</p>
                   <p className="text-on-surface font-semibold text-center">{selectedExhibitionBook.authors}</p>
                </div>
                <div className="md:w-3/5 p-8 flex flex-col max-h-[90vh]">
                   <div className="flex justify-between items-start mb-6">
                     <h2 className="serif text-4xl text-on-surface">{selectedExhibitionBook.title}</h2>
                     <button onClick={() => setSelectedExhibitionBook(null)} className="material-symbols-outlined text-outline hover:text-primary transition-colors hover:bg-surface-container p-1 rounded-full">close</button>
                   </div>
                   <div className="overflow-y-auto pr-4 mb-8 flex-grow custom-scrollbar">
                     <p className="text-secondary leading-relaxed text-[15px]">{selectedExhibitionBook.description}</p>
                   </div>
                   <button 
                     onClick={handleAddToLibrary}
                     disabled={isAddingBook}
                     className="bg-primary text-on-primary w-full py-4 rounded-xl font-bold font-label tracking-wide shadow-md hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center disabled:opacity-50"
                   >
                     {isAddingBook ? (
                       <span className="material-symbols-outlined animate-spin text-xl">sync</span>
                     ) : (
                       <>
                         <span className="material-symbols-outlined mr-2">library_add</span>
                         Add to my Library
                       </>
                     )}
                   </button>
                </div>
              </div>
            </div>
          )}

        </main>
      ) : (
        <main className="pt-32" style={{ animation: "fadeSlideIn 0.4s ease both" }}>
          <style>{`
            @keyframes fadeSlideIn {
              from { opacity: 0; transform: translateY(18px); }
              to   { opacity: 1; transform: translateY(0); }
            }
          `}</style>
          <Outlet />
        </main>
      )}
    </div>
  );
}
