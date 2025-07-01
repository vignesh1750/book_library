import React, { useState, useEffect } from "react";
import axios from "axios";
import SearchBar from "./SearchBar"; 
import "./AdminPage.css"; 

function AdminPage() {
  const [books, setBooks] = useState([]);
  const [checkouts, setCheckouts] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedTab, setSelectedTab] = useState("addBook"); 
  const [newBook, setNewBook] = useState({
    title: "",
    author: "",
    genre: "",
    description: "",
    average_rating: 0,
    count: 1,
  });
  const [image, setImage] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [filteredBooks, setFilteredBooks] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchBooks();
    fetchCheckouts();
    fetchUsers();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/books");
      setBooks(response.data);
      setFilteredBooks(response.data);
    } catch (error) {
      console.error("Error fetching books:", error);
    }
  };

  const fetchCheckouts = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/checkouts");
      setCheckouts(response.data);
    } catch (error) {
      console.error("Error fetching checkouts:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/users");
      console.log(response.data); 
      setUsers(response.data);  
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };
  

  const handleAddBook = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(newBook).forEach((key) => formData.append(key, newBook[key]));
    if (image) formData.append("image", image);

    try {
      await axios.post("http://localhost:5000/api/books/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      fetchBooks();
      setNewBook({
        title: "",
        author: "",
        genre: "",
        description: "",
        count: 1,
      });
      setImage(null);
    } catch (error) {
      console.error("Error adding book:", error);
    }
  };

  const handleDeleteBook = async (bookId) => {
    try {
      await axios.delete(`http://localhost:5000/api/books/delete/${bookId}`);
      fetchBooks();
    } catch (error) {
      console.error("Error deleting book:", error);
    }
  };

  const handleReturnBook = async (checkoutId) => {
    try {
      await axios.put(
        `http://localhost:5000/api/checkouts/return/${checkoutId}`
      );
      fetchCheckouts(); 
      fetchBooks(); 
    } catch (error) {
      console.error("Error returning book:", error);
    }
  };

 
  

  const handleSearch = (query) => {
    setSearchQuery(query);
    const lowerQuery = query.toLowerCase();

    const filteredBooks = books.filter(
      (book) =>
        book.title.toLowerCase().includes(lowerQuery) ||
        book.author.toLowerCase().includes(lowerQuery)
    );
    setFilteredBooks(filteredBooks);

    const user = users.find((user) => user.user_id === query);
    if (user) {
      setUserDetails(user);
    } else {
      setUserDetails(null);
    }
  };

  return (
    <div className="admin-page">
      {/* Sidebar Navigation */}
      <div className="sidebar">
        <button onClick={() => setSelectedTab("addBook")}>Add Book</button>
        <button onClick={() => setSelectedTab("deleteBook")}>
          Delete Book
        </button>
        <button onClick={() => setSelectedTab("searchBooks")}>
          Search Books
        </button>
        
        <button onClick={() => setSelectedTab("rentedBooks")}>
          Rented Books
        </button>
        <button onClick={() => setSelectedTab("returnedBooks")}>
          Returned Books
        </button>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {selectedTab === "addBook" && (
          <div>
            <h2>Add a New Book</h2>
            <form onSubmit={handleAddBook}>
              <input
                type="text"
                placeholder="Title"
                value={newBook.title}
                onChange={(e) =>
                  setNewBook({ ...newBook, title: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Author"
                value={newBook.author}
                onChange={(e) =>
                  setNewBook({ ...newBook, author: e.target.value })
                }
                required
              />
              <input
                type="text"
                placeholder="Genre"
                value={newBook.genre}
                onChange={(e) =>
                  setNewBook({ ...newBook, genre: e.target.value })
                }
                required
              />
              <textarea
                placeholder="Description"
                value={newBook.description}
                onChange={(e) =>
                  setNewBook({ ...newBook, description: e.target.value })
                }
              />
            
              <input
                type="number"
                placeholder="Count"
                value={newBook.count}
                onChange={(e) =>
                  setNewBook({
                    ...newBook,
                    count: parseInt(e.target.value, 10),
                  })
                }
                required
              />
              <input
                type="file"
                onChange={(e) => setImage(e.target.files[0])}
              />
              <button type="submit">Add Book</button>
            </form>
          </div>
        )}

        {selectedTab === "deleteBook" && (
          <div>
            <h2>Delete a Book</h2>
            <SearchBar onSearch={handleSearch} />
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Genre</th>
                  <th>Delete</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map((book) => (
                  <tr key={book.book_id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.genre}</td>
                    <td>
                      <button onClick={() => handleDeleteBook(book.book_id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {selectedTab === "searchBooks" && (
          <div>
            <h2>Search Books</h2>
            <SearchBar onSearch={handleSearch} />
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Genre</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {filteredBooks.map((book) => (
                  <tr key={book.book_id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.genre}</td>
                    <td>{book.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* {selectedTab === "searchUsers" && (
          <div>
            <h2>Search Users</h2>
            <SearchBar onSearch={handleSearch} />
            {userDetails && (
              <div>
                <h3>User Details</h3>
                <p>
                  <strong>User ID:</strong> {userDetails.user_id}
                </p>
                <p>
                  <strong>Name:</strong> {userDetails.name}
                </p>
                <p>
                  <strong>Email:</strong> {userDetails.email}
                </p>
                <h4>Rented Books:</h4>
                <ul>
                  {checkouts
                    .filter(
                      (checkout) =>
                        checkout.user_id === userDetails.user_id &&
                        !checkout.return_date
                    )
                    .map((checkout) => (
                      <li key={checkout.checkout_id}>{checkout.book_title}</li>
                    ))}
                </ul>
                <h4>Returned Books:</h4>
                <ul>
                  {checkouts
                    .filter(
                      (checkout) =>
                        checkout.user_id === userDetails.user_id &&
                        checkout.return_date
                    )
                    .map((checkout) => (
                      <li key={checkout.checkout_id}>{checkout.book_title}</li>
                    ))}
                </ul>
                <h4>Fines:</h4>
                <ul>
                  {checkouts
                    .filter(
                      (checkout) =>
                        checkout.user_id === userDetails.user_id &&
                        checkout.fine_amount > 0
                    )
                    .map((checkout) => (
                      <li key={checkout.checkout_id}>
                        ${checkout.fine_amount}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </div>
        )} */}

        {selectedTab === "rentedBooks" && (
          <div>
            <h2>Rented Books</h2>
            <SearchBar onSearch={handleSearch} />
            <table>
              <thead>
                <tr>
                  <th>Book Title</th>
                  <th>Checkout Date</th>
                  <th>Return</th>
                </tr>
              </thead>
              <tbody>
                {checkouts
                  .filter((checkout) => !checkout.return_date)
                  .map((checkout) => (
                    <tr key={checkout.checkout_id}>
                      <td>{checkout.book_title}</td>
                      <td>
                        {new Date(checkout.checkout_date).toLocaleDateString()}
                      </td>
                      <td>
                        <button
                          onClick={() => handleReturnBook(checkout.checkout_id)}
                        >
                          Return
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

{selectedTab === "returnedBooks" && (
  <div>
    <h2>Returned Books</h2>
    <SearchBar onSearch={handleSearch} />
    <table>
      <thead>
        <tr>
          <th>Book Title</th>
          <th>Return Date</th>
        </tr>
      </thead>
      <tbody>
        {checkouts
          .filter((checkout) => checkout.return_date)
          .map((checkout) => {
            const user = users.find((user) => user.user_id === checkout.user_id); 
            return (
              <tr key={checkout.checkout_id}>
                <td>{checkout.book_title}</td>
                <td>
                  {new Date(checkout.return_date).toLocaleDateString()}
                </td>
              </tr>
            );
          })}
      </tbody>
    </table>
  </div>
)}

      </div>
    </div>
  );
}

export default AdminPage;