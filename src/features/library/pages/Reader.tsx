import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router";
import { useTranslation, Trans } from "react-i18next";

const CHARS_PER_PAGE = 1200;

const paginateContent = (content: string, t: any) => {
  const pages = [];
  let start = 0;
  while (start < content.length) {
    let end = start + CHARS_PER_PAGE;
    if (end < content.length) {
      // Find the last space or newline within the slice to avoid word breaks
      while (end > start && content[end] !== ' ' && content[end] !== '\n') {
        end--;
      }
      if (end === start) end = start + CHARS_PER_PAGE; // No space found, fallback
    }
    pages.push(content.slice(start, end));
    start = end;
  }
  return pages.length ? pages : [t('reader.no_content')];
};

interface Bookmark {
  name: string;
  pageIndex: number;
}

export default function Reader() {
  const { bookId } = useParams();
  const [book, setBook] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();

  const [currentPage, setCurrentPage] = useState(0); // 0-indexed internally
  const [pages, setPages] = useState<string[]>([]);
  
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [isBookmarkMenuOpen, setIsBookmarkMenuOpen] = useState(false);
  const [newBookmarkName, setNewBookmarkName] = useState("");
  
  const [previousPage, setPreviousPage] = useState<number | null>(null);
  const [showGoBack, setShowGoBack] = useState(false);
  const hasInitialized = useRef(false);

  useEffect(() => {
    const fetchBook = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const resp = await fetch(`${import.meta.env.VITE_API_URL}/books/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (resp.ok) {
          const books = await resp.json();
          const foundBook = books.find((b: any) => b.id === bookId);
          if (foundBook) {
            setBook(foundBook);
            localStorage.setItem('lastOpenBookId', foundBook.id);
            const pgs = paginateContent(foundBook.content || "", t);
            setPages(pgs);
            
            const startPage = Math.max(0, Math.min((foundBook.current_page || 1) - 1, pgs.length - 1));
            setCurrentPage(startPage);
            
            try {
              if(foundBook.bookmarks) {
                setBookmarks(JSON.parse(foundBook.bookmarks));
              }
            } catch(e) {
                console.error("Error parsing bookmarks", e);
            }

            document.title = t('reader.reading_title', { title: foundBook.title });
          }
        }
      } catch (e) {
        console.error("Error fetching book", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBook();
  }, [bookId, t]);

  // Sync progress back to server when it changes
  useEffect(() => {
    if (!book || isLoading || pages.length === 0) return;
    if (!hasInitialized.current) {
        hasInitialized.current = true;
        return; // Skip save on initial load
    }
    const saveProgress = async () => {
      const token = localStorage.getItem('token');
      try {
        await fetch(`${import.meta.env.VITE_API_URL}/books/${bookId}/progress`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ current_page: currentPage + 1 })
        });
      } catch (e) {
        console.error("Failed to save progress", e);
      }
    };
    const timer = setTimeout(() => {
        saveProgress();
    }, 500); // debounce slightly
    return () => clearTimeout(timer);
  }, [currentPage, book, bookId, isLoading, pages.length]);

  const saveBookmarks = async (newBookmarks: Bookmark[]) => {
    setBookmarks(newBookmarks);
    const token = localStorage.getItem('token');
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/books/${bookId}/bookmarks`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ bookmarks: JSON.stringify(newBookmarks) })
      });
    } catch(e) {
        console.error("Failed to save bookmark", e);
    }
  };

  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBookmarkName.trim()) return;
    const updated = [...bookmarks, { name: newBookmarkName, pageIndex: currentPage }];
    saveBookmarks(updated);
    setNewBookmarkName("");
  };

  const jumpToPage = (index: number) => {
    setPreviousPage(currentPage);
    setShowGoBack(true);
    setCurrentPage(index);
    setIsBookmarkMenuOpen(false);
  };

  const goBackToPreviousPage = () => {
    if (previousPage !== null) {
      setCurrentPage(previousPage);
      setShowGoBack(false);
      setPreviousPage(null);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-[#FAF9F6] min-h-screen flex items-center justify-center">
        <div className="animate-spin material-symbols-outlined text-4xl text-primary">sync</div>
      </div>
    );
  }

  if (!book || pages.length === 0) {
    return (
      <div className="bg-surface text-on-surface min-h-screen pt-32 pb-24 px-6 flex flex-col items-center justify-center">
        <h1 className="serif text-4xl mb-4">{t('reader.book_not_found')}</h1>
        <Link to="/library" className="text-primary font-bold hover:underline mb-4">{t('reader.return_library')}</Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] text-[#2C2C2C] min-h-screen">
      <header className="fixed top-0 w-full z-10 bg-[#FAF9F6] border-b border-gray-200 shadow-sm py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <Link to="/library" className="material-symbols-outlined text-[#2C2C2C] hover:text-primary transition-colors">
            arrow_back
          </Link>
          <span className="serif text-xl line-clamp-1">{book.title}</span>
        </div>
        <div className="flex space-x-4 relative">
          <button className="material-symbols-outlined hover:text-primary transition-colors">text_format</button>
          
          <button onClick={() => setIsBookmarkMenuOpen(!isBookmarkMenuOpen)} className={`material-symbols-outlined hover:text-primary transition-colors relative ${isBookmarkMenuOpen ? 'text-primary' : ''}`}>
            bookmarks
            {bookmarks.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-sans font-bold">{bookmarks.length}</span>}
          </button>
          
          {isBookmarkMenuOpen && (
            <div className="absolute top-10 right-0 bg-white border border-gray-200 shadow-xl rounded-lg w-72 p-4 flex flex-col max-h-96 overflow-y-auto pointer-events-auto origin-top-right">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-lg font-sans text-gray-800">{t('reader.bookmarks')}</h3>
                <button onClick={() => setIsBookmarkMenuOpen(false)} className="material-symbols-outlined text-gray-400 hover:text-gray-600 text-sm">close</button>
              </div>
              
              <form onSubmit={handleAddBookmark} className="mb-4 flex flex-col space-y-2 font-sans">
                <input 
                  type="text" 
                  autoFocus
                  required
                  value={newBookmarkName}
                  onChange={e => setNewBookmarkName(e.target.value)}
                  placeholder={t('reader.bookmark_placeholder')}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-inner"
                />
                <button type="submit" className="w-full bg-primary text-white py-2 rounded text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm flex justify-center items-center space-x-1">
                  <span className="material-symbols-outlined text-sm">add</span>
                  <span>{t('reader.add_bookmark')}</span>
                </button>
              </form>

              <div className="border-t border-gray-100 pt-3 flex-grow overflow-y-auto space-y-2 font-sans">
                {bookmarks.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-2 italic bg-gray-50 rounded">{t('reader.no_bookmarks')}</p>
                ) : (
                  bookmarks.map((bm, idx) => (
                    <div key={idx} className="flex justify-between items-center group bg-gray-50 hover:bg-primary/5 rounded p-2 transition-colors">
                      <button 
                        onClick={() => jumpToPage(bm.pageIndex)}
                        className="text-left text-sm text-gray-700 font-medium hover:text-primary truncate flex-grow mr-2"
                      >
                        {bm.name}
                      </button>
                      <span className="text-xs font-mono text-gray-400 bg-white px-1.5 py-0.5 rounded shadow-sm border border-gray-100">{t('reader.pg', { page: bm.pageIndex + 1 })}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </header>
      
      <main className="pt-24 pb-24 px-6 md:px-12 max-w-3xl mx-auto font-serif text-lg leading-relaxed space-y-6">
        
        {currentPage === 0 && (
          <div className="mb-12 text-center border-b border-gray-200 pb-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">{book.title}</h1>
            {book.isbn && <p className="text-gray-500 font-sans text-sm tracking-widest uppercase mb-4 font-semibold">ISBN: {book.isbn}</p>}
            <p className="italic text-gray-700 max-w-2xl mx-auto">{book.description}</p>
          </div>
        )}
        
        {showGoBack && previousPage !== null && (
          <div className="flex justify-center mb-6">
            <button 
              onClick={goBackToPreviousPage} 
              className="bg-primary/10 text-primary px-5 py-2 rounded-full flex items-center space-x-2 text-sm font-sans font-bold hover:bg-primary/20 transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-sm">undo</span>
              <span>{t('reader.return_page', { page: previousPage + 1 })}</span>
            </button>
          </div>
        )}

        <div className="text-justify bg-white/60 p-8 rounded-xl shadow-sm border border-gray-100 min-h-[60vh] space-y-4">
          {pages[currentPage]?.split('\n').map((para: string, idx: number) => {
            const strippedPara = para.trim();
            if (strippedPara.startsWith('# ')) return <h1 key={idx} className="text-3xl font-bold mt-8 mb-4 text-gray-900">{strippedPara.replace('# ', '')}</h1>;
            if (strippedPara.startsWith('## ')) return <h2 key={idx} className="text-2xl font-bold mt-6 mb-3 text-primary">{strippedPara.replace('## ', '')}</h2>;
            if (!strippedPara) return <br key={idx} />;
            return <p key={idx} className="indent-8 text-gray-800 leading-loose">{strippedPara}</p>;
          })}
        </div>

        <div className="flex justify-between items-center mt-8 font-sans">
          <button 
            disabled={currentPage === 0} 
            onClick={() => { setShowGoBack(false); setCurrentPage(p => p - 1); window.scrollTo(0, 0); }}
            className="flex items-center space-x-2 px-6 py-3 rounded-lg border border-gray-200 hover:bg-gray-50 hover:shadow-sm disabled:opacity-40 disabled:hover:shadow-none transition-all text-gray-700 font-medium bg-white"
          >
            <span className="material-symbols-outlined">chevron_left</span>
            <span>{t('reader.previous')}</span>
          </button>
          
          <div className="flex flex-col items-center">
            <span className="text-sm text-gray-500 font-bold bg-gray-100 px-3 py-1 rounded-full">
              <Trans i18nKey="reader.page_of" values={{ current: currentPage + 1, total: pages.length }}>
                Page <span className="font-normal text-gray-400">{{current: currentPage + 1}}</span> of {{total: pages.length}}
              </Trans>
            </span>
          </div>
          
          <button 
            disabled={currentPage === pages.length - 1} 
            onClick={() => { setShowGoBack(false); setCurrentPage(p => p + 1); window.scrollTo(0, 0); }}
            className="flex items-center space-x-2 px-6 py-3 rounded-lg border border-gray-200 hover:bg-gray-50 hover:shadow-sm disabled:opacity-40 disabled:hover:shadow-none transition-all text-gray-700 font-medium bg-white"
          >
            <span>{t('reader.next')}</span>
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </main>

      <footer className="fixed bottom-0 w-full bg-[#FAF9F6]/90 backdrop-blur-md border-t border-gray-200 py-3 px-6 text-center text-xs text-gray-500 font-sans flex justify-between items-center">
        <span className="font-semibold text-gray-600 line-clamp-1 max-w-[30%]">{book.title}</span>
        <span className="font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{t('reader.read_percent', { percent: Math.round(((currentPage + 1) / pages.length) * 100) })}</span>
        <span className="font-semibold text-gray-600 font-mono">{currentPage + 1} / {pages.length}</span>
      </footer>
    </div>
  );
}
