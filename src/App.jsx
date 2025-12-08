import { useEffect, useState } from "react";
import Book from "./Book";
import BtnPlus from "./BtnPlus";
import AddBookModal from "./AddBookModal";
import BookFilter from "./BookFilter";
import "./App.css";
import data from "./data.json";

const STORAGE_KEY = "bookCatalog_books";

export default function App() {
    const [books, setBooks] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBook, setEditingBook] = useState(null);
    const [filterCriteria, setFilterCriteria] = useState({
        author: "",
    });

    // Load books from localStorage on mount
    useEffect(() => {
        const savedBooks = localStorage.getItem(STORAGE_KEY);
        if (savedBooks) {
            try {
                const parsedBooks = JSON.parse(savedBooks);
                setBooks(parsedBooks);
            } catch (error) {
                console.error("Error loading books from localStorage:", error);
                // If error, load default data
                loadDefaultBooks();
            }
        } else {
            // If no saved books, load default data
            loadDefaultBooks();
        }
    }, []);

    // Save books to localStorage whenever books change
    useEffect(() => {
        if (books.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
        }
    }, [books]);

    const loadDefaultBooks = () => {
        // Transform data to include selected property and use title as author
        const transformedData = data.map((book) => ({
            ...book,
            author: book.subtitle || "Unknown Author",
            publisher: "Unknown Publisher",
            publicationYear: "Unknown",
            language: "English",
            pages: "Unknown",
            selected: false,
            isUserAdded: false, // Mark as default books
        }));
        setBooks(transformedData);
    };

    const handleAddBook = () => {
        setEditingBook(null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingBook(null);
    };

    const handleBookSelect = (bookId) => {
        setBooks((prev) =>
            prev.map((book) => ({
                ...book,
                selected: book.isbn13 === bookId ? !book.selected : false,
            }))
        );
    };

    const handleDeleteSelected = () => {
        setBooks((prev) => prev.filter((book) => !book.selected));
    };

    const handleUpdateSelected = () => {
        const selectedBook = books.find((book) => book.selected);
        if (selectedBook) {
            setEditingBook(selectedBook);
            setIsModalOpen(true);
        }
    };

    const handleAddNewBook = (newBookData) => {
        if (editingBook) {
            // Update existing book
            setBooks((prev) =>
                prev.map((book) =>
                    book.isbn13 === editingBook.isbn13
                        ? {
                              ...book,
                              title: newBookData.title,
                              author: newBookData.author,
                              subtitle: newBookData.author,
                              publisher:
                                  newBookData.publisher || "Unknown Publisher",
                              publicationYear:
                                  newBookData.publicationYear || "Unknown",
                              language: newBookData.language || "Unknown",
                              pages: newBookData.pages || "Unknown",
                              image:
                                  newBookData.imageUrl ||
                                  "https://via.placeholder.com/200x300?text=No+Image",
                              selected: false,
                          }
                        : book
                )
            );
        } else {
            // Add new book
            const newBook = {
                isbn13: Date.now().toString(), // Generate unique ID
                title: newBookData.title,
                author: newBookData.author,
                subtitle: newBookData.author, // Keep subtitle for compatibility
                publisher: newBookData.publisher || "Unknown Publisher",
                publicationYear: newBookData.publicationYear || "Unknown",
                language: newBookData.language || "Unknown",
                pages: newBookData.pages || "Unknown",
                image:
                    newBookData.imageUrl ||
                    "https://via.placeholder.com/200x300?text=No+Image",
                url: "#", // Default URL since it's not in the form
                price: "N/A", // Default price since it's not in the form
                selected: false,
                isUserAdded: true, // Mark as user-added book
            };
            setBooks((prev) => [...prev, newBook]);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilterCriteria((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Get unique authors from user-added books
    const uniqueAuthors = [
        ...new Set(
            books
                .filter((book) => book.isUserAdded)
                .map((book) => book.author)
                .filter((author) => author && author.trim() !== "")
        ),
    ].sort();

    // Filter books based on criteria - only show user-added books
    const filteredBooks = books.filter((book) => {
        // Only show user-added books (hide existing/default books)
        if (!book.isUserAdded) return false;

        const matchesAuthor =
            !filterCriteria.author || book.author === filterCriteria.author;
        return matchesAuthor;
    });

    return (
        <div className='app'>
            <header className='app-header'>
                <h1>Book Catalog</h1>
            </header>

            <div className='content'>
                <div className='main-layout'>
                    <div className='btn-plus-container'>
                        <BookFilter
                            filterCriteria={filterCriteria}
                            onFilterChange={handleFilterChange}
                            authors={uniqueAuthors}
                        />
                        <BtnPlus onClick={handleAddBook} />
                        <div className='action-buttons'>
                            <button
                                className='btn-update'
                                onClick={handleUpdateSelected}
                                title='Edit selected book'>
                                Edit
                            </button>
                            <button
                                className='btn-delete'
                                onClick={handleDeleteSelected}
                                title='Delete selected book'>
                                Delete
                            </button>
                        </div>
                    </div>
                    <div className='books-grid'>
                        {filteredBooks.map((b) => (
                            <Book
                                key={b.isbn13}
                                image={b.image}
                                title={b.title}
                                authors={b.author}
                                url={b.url}
                                price={b.price}
                                isSelected={b.selected}
                                onSelect={() => handleBookSelect(b.isbn13)}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <footer className='footer'>
                <p>Primcharlin Kiattipoompun Set G</p>
            </footer>

            <AddBookModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onAddBook={handleAddNewBook}
                editingBook={editingBook}
            />
        </div>
    );
}
