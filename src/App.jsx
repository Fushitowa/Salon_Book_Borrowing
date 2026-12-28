import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "./supabase";

const categories = ["All", "Anime", "Manga", "Comics", "Graphic Novel"];

const fallbackBooks = [
  { id: 1, title: "One Piece, Vol. 1", author: "Eiichiro Oda", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781569319017-L.jpg" },
  { id: 2, title: "Naruto, Vol. 1", author: "Masashi Kishimoto", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781569319000-L.jpg" },
  { id: 3, title: "Attack on Titan, Vol. 1", author: "Hajime Isayama", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781612620244-L.jpg" },
  { id: 4, title: "Death Note, Vol. 1", author: "Tsugumi Ohba & Takeshi Obata", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781421501680-L.jpg" },
  { id: 5, title: "Demon Slayer, Vol. 1", author: "Koyoharu Gotouge", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781974700523-L.jpg" },
  { id: 6, title: "Fullmetal Alchemist, Vol. 1", author: "Hiromu Arakawa", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781591169208-L.jpg" },
  { id: 7, title: "Inuyasha, Vol. 1", author: "Rumiko Takahashi", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781569319475-L.jpg" },
  { id: 8, title: "Sailor Moon, Vol. 1", author: "Naoko Takeuchi", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781935429746-L.jpg" },
  { id: 9, title: "Dragon Ball, Vol. 1", author: "Akira Toriyama", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781569319208-L.jpg" },
  { id: 10, title: "Bleach, Vol. 1", author: "Tite Kubo", category: "Anime", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781591164418-L.jpg" },
  { id: 11, title: "Berserk, Vol. 1", author: "Kentaro Miura", category: "Manga", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781593070205-L.jpg" },
  { id: 12, title: "Vagabond, Vol. 1", author: "Takehiko Inoue", category: "Manga", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781421520544-L.jpg" },
  { id: 13, title: "Batman: Year One", author: "Frank Miller & David Mazzucchelli", category: "Comics", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781401207526-L.jpg" },
  { id: 14, title: "Watchmen", author: "Alan Moore & Dave Gibbons", category: "Comics", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9780930289232-L.jpg" },
  { id: 15, title: "Maus I: My Father Bleeds History", author: "Art Spiegelman", category: "Graphic Novel", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9780394747231-L.jpg" },
  { id: 16, title: "Persepolis: The Story of a Childhood", author: "Marjane Satrapi", category: "Graphic Novel", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9780375714573-L.jpg" },
  { id: 17, title: "The Sandman: Preludes & Nocturnes", author: "Neil Gaiman & Sam Kieth", category: "Comics", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781563892271-L.jpg" },
  { id: 18, title: "The Walking Dead: Book One", author: "Robert Kirkman", category: "Comics", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781582406190-L.jpg" },
  { id: 19, title: "Akira, Vol. 1", author: "Katsuhiro Otomo", category: "Manga", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781935429005-L.jpg" },
  { id: 20, title: "D.Gray-Man, Vol. 1", author: "Katsura Hoshino", category: "Manga", available: true, cover_url: "https://covers.openlibrary.org/b/isbn/9781421506234-L.jpg" },
];

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15Z" />
    </svg>
  );
}

function App() {
  const [books, setBooks] = useState(fallbackBooks);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);
  const [borrowerName, setBorrowerName] = useState("");
  const [borrowDate, setBorrowDate] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState(false);
  const [borrowInProgress, setBorrowInProgress] = useState(false);
  const dialogRef = useRef(null);
  const nameInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function loadBooks() {
      try {
        const { data, error } = await supabase
          .from("books")
          .select("id, title, author, category, available, cover_url")
          .order("id");

        if (cancelled) return;
        if (error) {
          setLoadError(error.message);
          setBooks(fallbackBooks);
        } else {
          setLoadError("");
          setBooks(data ?? []);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error.message);
          setBooks(fallbackBooks);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBooks();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleBooks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return books.filter((book) => {
      const categoryMatches = activeCategory === "All" || book.category === activeCategory;
      const searchMatches =
        query === "" ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);
      return categoryMatches && searchMatches;
    });
  }, [activeCategory, books, search]);

  useEffect(() => {
    if (selectedBook) {
      dialogRef.current?.showModal();
      nameInputRef.current?.focus();
    }
  }, [selectedBook]);

  function openBorrowDialog(book) {
    setSelectedBook(book);
    setBorrowerName("");
    setBorrowDate(new Date().toISOString().split("T")[0]);
    setFormMessage("");
    setFormError(false);
  }

  function closeDialog() {
    dialogRef.current?.close();
    setSelectedBook(null);
  }

  async function confirmBorrow() {
    if (!borrowerName.trim()) {
      setFormError(true);
      setFormMessage("Please enter the borrower name.");
      nameInputRef.current?.focus();
      return;
    }

    if (!borrowDate) {
      setFormError(true);
      setFormMessage("Please select a borrow date.");
      return;
    }

    setBorrowInProgress(true);
    try {
      const { error } = await supabase.rpc("borrow_book", {
        p_book_id: selectedBook.id,
        p_borrower_name: borrowerName.trim(),
        p_borrow_date: borrowDate,
      });

      if (error) {
        setFormError(true);
        setFormMessage(error.message);
        return;
      }

      setBooks((currentBooks) =>
        currentBooks.map((book) =>
          book.id === selectedBook.id ? { ...book, available: false } : book,
        ),
      );
      setFormError(false);
      setFormMessage(`${selectedBook.title} is now borrowed.`);
      window.setTimeout(closeDialog, 900);
    } catch (error) {
      setFormError(true);
      setFormMessage(error.message);
    } finally {
      setBorrowInProgress(false);
    }
  }

  const availableCount = books.filter((book) => book.available).length;

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#" aria-label="salon_Books home">
            <img
              className="brand-logo"
              src="/salon-books-logo.png"
              alt="salon_Books logo"
            />
            <span>
              <strong>salon_Books</strong>
              <small>Private book library</small>
            </span>
          </a>

          <label className="search-field" htmlFor="searchInput">
            <SearchIcon />
            <input
              id="searchInput"
              type="search"
              placeholder="Search title or creator..."
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>

          <button
            className="staff-link"
            type="button"
            onClick={() => window.alert("Staff portal is ready for librarian sign-in.")}
          >
            Staff access
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Curated collection · 2026</span>
            <h1>Stories worth<br /><em>keeping close.</em></h1>
            <p>
              Discover manga, comics, and graphic novels selected for readers who
              want more than a quick scroll.
            </p>
          </div>
          <div className="hero-stats">
            <div><strong>{books.length || 20}</strong><span>Titles</span></div>
            <div><strong>{availableCount}</strong><span>Available</span></div>
            <div><strong>01</strong><span>Copy each</span></div>
          </div>
        </div>
      </section>

      <main className="library-layout">
        <aside className="filter-panel" aria-label="Library filters">
          <div>
            <span className="panel-label">Browse collection</span>
            <nav className="filter-list">
              {categories.map((category) => (
                <button
                  className={category === activeCategory ? "active" : ""}
                  type="button"
                  key={category}
                  onClick={() => setActiveCategory(category)}
                >
                  <span>{category}</span>
                  <small>
                    {category === "All"
                      ? books.length
                      : books.filter((book) => book.category === category).length}
                  </small>
                </button>
              ))}
            </nav>
          </div>
          <div className="library-note">
            <span>Borrowing rule</span>
            <p>Each title is a single-copy edition. Borrowed books are unavailable until returned.</p>
          </div>
        </aside>

        <section className="collection" aria-labelledby="collectionTitle">
          <div className="collection-heading">
            <div>
              <span className="section-index">01 / Collection</span>
              <h2 id="collectionTitle">{activeCategory === "All" ? "The full shelf" : activeCategory}</h2>
            </div>
            <p>
              {loadError
                ? "Preview collection · database unavailable"
                : `${visibleBooks.length} ${visibleBooks.length === 1 ? "title" : "titles"} in view`}
            </p>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="loading-mark" />
              <h2>Opening the collection...</h2>
            </div>
          ) : visibleBooks.length > 0 ? (
            <div className="book-grid">
              {visibleBooks.map((book) => (
                <article className="book-card" key={book.id}>
                  <div className="cover-wrap">
                    <img
                      src={book.cover_url}
                      alt={`Original cover of ${book.title}`}
                      loading="lazy"
                    />
                    <span className={`status-badge${book.available ? "" : " borrowed"}`}>
                      {book.available ? "Available" : "Borrowed"}
                    </span>
                  </div>
                  <div className="book-details">
                    <span className="book-category">{book.category}</span>
                    <h3>{book.title}</h3>
                    <p>{book.author}</p>
                    <button
                      type="button"
                      disabled={!book.available}
                      onClick={() => openBorrowDialog(book)}
                    >
                      {book.available ? "Borrow title" : "Currently out"}
                      <span aria-hidden="true">↗</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <BookIcon />
              <h2>No titles found</h2>
              <p>Try another title, creator, or collection.</p>
            </div>
          )}
        </section>
      </main>

      <footer>
        <span>salon_Books Library · 2026</span>
        <span>Independent reading, thoughtfully curated.</span>
      </footer>

      <dialog
        className="borrow-dialog"
        ref={dialogRef}
        onCancel={(event) => {
          event.preventDefault();
          closeDialog();
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        <button className="dialog-close" type="button" aria-label="Close dialog" onClick={closeDialog}>
          ×
        </button>
        <div className="dialog-content">
          <span className="dialog-kicker">Borrow this edition</span>
          <h2>{selectedBook?.title}</h2>
          <p className="dialog-author">{selectedBook?.author}</p>
          <div className="form-field">
            <label htmlFor="borrowerName">Borrower name</label>
            <input
              id="borrowerName"
              ref={nameInputRef}
              type="text"
              placeholder="Full name"
              value={borrowerName}
              onChange={(event) => setBorrowerName(event.target.value)}
            />
          </div>
          <div className="form-field">
            <label htmlFor="borrowDate">Borrow date</label>
            <input
              id="borrowDate"
              type="date"
              value={borrowDate}
              onChange={(event) => setBorrowDate(event.target.value)}
            />
          </div>
          <button
            className="confirm-button"
            type="button"
            disabled={borrowInProgress}
            onClick={confirmBorrow}
          >
            {borrowInProgress ? "Recording..." : "Confirm borrowing"}
          </button>
          <p className={`form-message${formError ? " error" : ""}`} role="status">
            {formMessage}
          </p>
        </div>
      </dialog>
    </>
  );
}

export default App;
