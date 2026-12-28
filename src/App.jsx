import { useEffect, useMemo, useRef, useState } from "react";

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

const initialBooks = [
  { id: 1, title: "The Silent Horizon", author: "Mara Velasquez", category: "Sci-Fi", available: true, color: "#243c93" },
  { id: 2, title: "A Tale of Two Shadows", author: "Oliver Reed", category: "Fantasy", available: true, color: "#6150a5" },
  { id: 3, title: "The Last Lighthouse", author: "Sofia Bennett", category: "Romance", available: true, color: "#b74d54" },
  { id: 4, title: "Code of the Wild", author: "Nathan Cole", category: "Action", available: false, color: "#2e735f" },
  { id: 5, title: "Whispers in the Attic", author: "Elena Graves", category: "Horror", available: true, color: "#33374a" },
  { id: 6, title: "The Forgotten Kingdom", author: "James Hale", category: "Fantasy", available: true, color: "#8a5936" },
  { id: 7, title: "Small Steps, Big Dreams", author: "Clara Mason", category: "Educational", available: true, color: "#2d79a8" },
  { id: 8, title: "The Curious Moon", author: "Hannah Lee", category: "Children's Book", available: true, color: "#dc7e3e" },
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
  const [books, setBooks] = useState(initialBooks);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);
  const [borrowerName, setBorrowerName] = useState("");
  const [borrowDate, setBorrowDate] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState(false);
  const dialogRef = useRef(null);
  const nameInputRef = useRef(null);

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

  function confirmBorrow() {
    if (!borrowerName.trim()) {
      setFormError(true);
      setFormMessage("Please enter the borrower name.");
      nameInputRef.current?.focus();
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

          {visibleBooks.length > 0 ? (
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
          <button className="confirm-button" type="button" onClick={confirmBorrow}>
            Confirm borrowing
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
