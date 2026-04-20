import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { fetchWikipediaContent } from "../../../utils/bookUtils";

interface Book {
  id: string;
  isbn: string;
  title: string;
  coverUrl: string;
  description: string;
  content?: string;
  current_page?: number;
  bookmarks?: string;
}



export default function Library() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isbn, setIsbn] = useState("");
  const [title, setTitle] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isLoadingApi, setIsLoadingApi] = useState(false);
  
  const navigate = useNavigate();

  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userNickname, setUserNickname] = useState("");

  useEffect(() => {
    document.title = "Library · Smartshelf";
    
    const token = localStorage.getItem('token');
    if (!token) {
      setIsLoadingUser(false);
      return;
    }

    const initLibrary = async () => {
      try {
        const userRes = await fetch(`${import.meta.env.VITE_API_URL}/users/me/`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (userRes.ok) {
          const userData = await userRes.json();
          setUserNickname(userData.nickname);
          setIsAuthenticated(true);
          
          const booksRes = await fetch(`${import.meta.env.VITE_API_URL}/books/`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (booksRes.ok) {
            const userBooks = await booksRes.json();
            setBooks(userBooks);
          }
        }
      } catch (error) {
        console.error("Error loading library:", error);
      } finally {
        setIsLoadingUser(false);
      }
    };

    initLibrary();
  }, []);

  useEffect(() => {
    // Automatically fetch book details when ISBN length seems valid (10 or 13)
    const cleanlyIsbn = isbn.replace(/-/g, "").trim();
    if (cleanlyIsbn.length === 10 || cleanlyIsbn.length === 13) {
      fetchBookByIsbn(cleanlyIsbn);
    }
  }, [isbn]);

  const fetchBookByIsbn = async (searchIsbn: string) => {
    setIsLoadingApi(true);
    try {
      const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${searchIsbn}`);
      const data = await response.json();
      if (data.items && data.items.length > 0) {
        const volumeInfo = data.items[0].volumeInfo;
        if (volumeInfo.title) setTitle(volumeInfo.title);
        if (volumeInfo.description) setDescription(volumeInfo.description);
        if (volumeInfo.imageLinks && volumeInfo.imageLinks.thumbnail) {
          // Replace http with https for mixed content issues
          setCoverUrl(volumeInfo.imageLinks.thumbnail.replace("http:", "https:"));
        } else if (volumeInfo.imageLinks && volumeInfo.imageLinks.smallThumbnail) {
          setCoverUrl(volumeInfo.imageLinks.smallThumbnail.replace("http:", "https:"));
        }
      }
    } catch (e) {
      console.error("Failed to fetch book via ISBN", e);
    } finally {
      setIsLoadingApi(false);
    }
  };

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    
    setIsLoadingApi(true);
    const token = localStorage.getItem('token');
    
    const generatedContent = await fetchWikipediaContent(title, description);
    
    const newBook: Book = {
      id: crypto.randomUUID(),
      isbn,
      title,
      coverUrl,
      description,
      content: generatedContent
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
        const addedBook = await resp.json();
        setBooks([...books, addedBook]);
        
        // reset form
        setIsAdding(false);
        setIsbn("");
        setTitle("");
        setCoverUrl("");
        setDescription("");
      } else {
        alert("Failed to add book.");
      }
    } catch (e) {
      console.error(e);
      alert("Error adding book to library.");
    } finally {
      setIsLoadingApi(false);
    }
  };

  const handleRead = (bookId: string) => {
    // For now, let's navigate to a reading route, or maybe an alert if it doesn't exist
    navigate(`/read/${bookId}`);
  };

  if (isLoadingUser) {
    return (
      <div className="bg-surface min-h-screen flex items-center justify-center pt-32">
        <div className="animate-spin material-symbols-outlined text-4xl text-primary">sync</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="bg-surface text-on-surface min-h-screen pt-32 pb-24 px-6 md:px-12">
        <div className="max-w-2xl mx-auto bg-surface-container-low p-12 rounded-xl text-center border-2 border-dashed border-outline-variant/30 mt-20">
          <span className="material-symbols-outlined text-5xl text-outline mb-4">lock</span>
          <h3 className="serif text-3xl mb-4 text-on-surface">Private Library</h3>
          <p className="text-secondary font-body mb-8 text-lg">You must be logged in to access and curate your personal collection of books.</p>
          <Link to="/login" className="inline-block bg-primary text-on-primary px-8 py-3 rounded-md font-label font-bold hover:opacity-90 transition-all shadow-md">
            Login to SmartShelf
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen">
      <main className="pt-32 pb-24 px-6 md:px-12 max-w-screen-2xl mx-auto">
        <Link to="/" className="inline-flex items-center space-x-2 text-primary hover:underline mb-8 font-label font-bold">
          <span className="material-symbols-outlined">arrow_back</span>
          <span>Go back to main page</span>
        </Link>
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="serif text-5xl text-on-surface mb-2">{userNickname ? `${userNickname}'s Library` : "My Library"}</h1>
            <p className="text-secondary font-body text-lg">Your curated collection of literary pieces.</p>
          </div>
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="bg-primary text-on-primary px-6 py-3 rounded-md font-label font-bold hover:opacity-90 transition-all flex items-center space-x-2"
          >
            <span className="material-symbols-outlined">{isAdding ? 'close' : 'add'}</span>
            <span>{isAdding ? 'Cancel' : 'Add Book'}</span>
          </button>
        </div>

        {isAdding && (
          <div className="bg-surface-container-low p-8 rounded-xl mb-12 shadow-lg max-w-3xl mx-auto border border-outline-variant/30">
            <h3 className="serif text-2xl mb-6 text-on-surface">Add a New Book</h3>
            <form onSubmit={handleAddBook} className="space-y-6">
              <div>
                <label className="block text-sm font-label font-bold mb-2 text-on-surface">ISBN (Auto-fill via Google Books)</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 placeholder-outline focus:ring-2 focus:ring-primary text-on-surface outline-none"
                    placeholder="e.g. 9780143110156"
                  />
                  {isLoadingApi && (
                     <div className="absolute right-4 top-3 animate-spin">
                       <span className="material-symbols-outlined text-outline">sync</span>
                     </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-label font-bold mb-2 text-on-surface">Book Title *</label>
                  <input 
                    required
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 focus:ring-2 focus:ring-primary text-on-surface outline-none"
                    placeholder="Title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-label font-bold mb-2 text-on-surface">Cover Image URL</label>
                  <input 
                    type="text" 
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 focus:ring-2 focus:ring-primary text-on-surface outline-none"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-label font-bold mb-2 text-on-surface">Description (optional)</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-surface-container-highest border-none rounded-md px-4 py-3 focus:ring-2 focus:ring-primary text-on-surface outline-none min-h-[100px]"
                  placeholder="A brief summary..."
                />
              </div>

              {coverUrl && (
                <div className="mt-4">
                  <p className="text-sm font-bold text-outline mb-2">Cover Preview</p>
                  <img src={coverUrl} alt="Cover Preview" className="h-32 object-cover rounded shadow-md" />
                </div>
              )}

              <div className="pt-4 flex justify-end">
                <button 
                  type="submit"
                  className="bg-primary text-on-primary px-8 py-3 rounded-md font-label font-bold hover:opacity-90 transition-all shadow-md"
                >
                  Confirm Add Book
                </button>
              </div>
            </form>
          </div>
        )}

        {books.length === 0 ? (
          <div className="text-center py-24 border-2 border-dashed border-outline-variant/30 rounded-xl">
            <span className="material-symbols-outlined text-6xl text-outline mb-4">menu_book</span>
            <h3 className="serif text-2xl text-on-surface mb-2">Your library is empty</h3>
            <p className="text-secondary font-body">Add your first book to begin curating your collection.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-10 gap-6">
            {books.map(book => (
               <div key={book.id} className="group cursor-pointer" onClick={() => handleRead(book.id)}>
                 <div className="relative bg-surface-container-low p-5 rounded-lg transition-all duration-500 hover:-translate-y-2 shadow-sm hover:shadow-xl h-full flex flex-col">
                   <div className="aspect-[2/3] mb-5 overflow-hidden shadow-md rounded-md bg-surface-container-highest">
                     {book.coverUrl ? (
                        <img 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                          alt={`Cover of ${book.title}`} 
                          src={book.coverUrl} 
                        />
                     ) : (
                        <div className="w-full h-full flex items-center justify-center text-outline">
                           <span className="material-symbols-outlined text-4xl">book</span>
                        </div>
                     )}
                   </div>
                   <h3 className="serif text-xl mb-1 text-on-surface line-clamp-2">{book.title}</h3>
                   <p className="text-secondary text-sm font-body line-clamp-3 mb-4 flex-grow">{book.description || "No description available."}</p>
                   {book.isbn && <p className="text-xs text-outline font-mono">ISBN: {book.isbn}</p>}
                   
                   <div className="mt-4 pt-4 border-t border-outline-variant/20 flex justify-between items-center group-hover:text-primary transition-colors">
                     <span className="font-label font-bold text-sm">Start Reading</span>
                     <span className="material-symbols-outlined text-sm">auto_stories</span>
                   </div>
                 </div>
               </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
