import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "./supabase";

const categories = [
  "All",
  "Action",
  "Romance",
  "Horror",
  "Sci-Fi",
  "Fantasy",
  "Fiction",
  "Non-Fiction",
  "History",
  "Educational",
  "Children's Book",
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
  const [books, setBooks] = useState([]);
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
          .select("id, title, author, category, available, color")
          .order("id");

        if (cancelled) return;

        if (error) {
          setLoadError(error.message);
        } else {
          setBooks(data ?? []);
        }
      } catch (error) {
        if (!cancelled) setLoadError(error.message);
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

  const catalogTitle = activeCategory === "All" ? "Complete Library" : activeCategory;
  const catalogDescription =
    activeCategory === "All"
      ? "Browse every available title"
      : `Browse ${activeCategory.toLowerCase()} titles`;

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="#" aria-label="BlueShelf home">
            <span className="brand-mark" aria-hidden="true">B</span>
            <span className="brand-text">
              <strong>BlueShelf</strong>
              <small>Book Rental</small>
            </span>
          </a>

          <label className="search-box" htmlFor="searchInput">
            <SearchIcon />
            <input
              id="searchInput"
              type="search"
              placeholder="Search 100+ titles or authors..."
              autoComplete="off"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <button
            className="staff-button"
            type="button"
            onClick={() => window.alert("Staff portal is ready for librarian sign-in.")}
          >
            Staff Portal
          </button>
        </div>

        <nav className="category-nav" aria-label="Book categories">
          <div className="category-list">
            {categories.map((category) => (
              <button
                className={`category-button${category === activeCategory ? " active" : ""}`}
                type="button"
                key={category}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main>
        <section className="catalog" aria-labelledby="catalogTitle">
          <div className="catalog-heading">
            <div>
              <h1 id="catalogTitle">{catalogTitle}</h1>
              <p>{catalogDescription}</p>
            </div>
            <span className="title-count">
              {visibleBooks.length} {visibleBooks.length === 1 ? "title" : "titles"} (Single Copy)
            </span>
          </div>

          {loading ? (
            <div className="empty-state">
              <h2>Loading library...</h2>
            </div>
          ) : loadError ? (
            <div className="empty-state">
              <h2>Could not load the library</h2>
              <p>{loadError}</p>
            </div>
          ) : visibleBooks.length > 0 ? (
            <div className="book-grid">
              {visibleBooks.map((book) => (
                <article className="book-card" key={book.id}>
                  <div className="book-cover" style={{ "--cover-color": book.color }}>
                    <div className="book-cover-inner">
                      <span>{book.category}</span>
                      <strong>{book.title}</strong>
                    </div>
                  </div>
                  <div className="book-info">
                    <h2>{book.title}</h2>
                    <p className="book-author">by {book.author}</p>
                    <div className="book-footer">
                      <span className={`availability${book.available ? "" : " unavailable"}`}>
                        {book.available ? "Available" : "Borrowed"}
                      </span>
                      <button
                        className="borrow-button"
                        type="button"
                        disabled={!book.available}
                        onClick={() => openBorrowDialog(book)}
                      >
                        {book.available ? "Borrow" : "Unavailable"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon"><BookIcon /></div>
              <h2>No books found</h2>
              <p>Try another search or choose a different category.</p>
            </div>
          )}
        </section>
      </main>

      <footer>
        <span>&copy; 2026 BlueShelf Book Rental</span>
        <span>Librarian Access</span>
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
          &times;
        </button>
        <div className="dialog-content">
          <span className="dialog-eyebrow">Borrow a book</span>
          <h2>{selectedBook?.title}</h2>
          <p>by {selectedBook?.author}</p>
          <div className="form-field">
            <label htmlFor="borrowerName">Borrower name</label>
            <input
              id="borrowerName"
              ref={nameInputRef}
              type="text"
              placeholder="Enter your name"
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
            {borrowInProgress ? "Borrowing..." : "Confirm borrowing"}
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
