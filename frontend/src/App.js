import React, { useState, useEffect } from "react";
import axios from "axios";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import SearchBar from "./components/SearchBar";

import BookList from "./components/BookList";
import Login from "./components/Login";
import Signup from "./components/Signup";
import BookDetails from "./components/BookDetails";
import BookCheckout from "./components/BookCheckout";
import Profile from "./components/Profile"; 
import { saveAs } from "file-saver"; 
import "./App.css";
import AdminPage from "./components/AdminPage";

const App = () => {
  const [booksData, setBooksData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState(null);
  const [receiptUrl, setReceiptUrl] = useState(""); 
  const [userEmail, setUserEmail] = useState("");
  const [userRole, setUserRole] = useState(null);
  useEffect(() => {
    if (isLoggedIn) {
      const fetchBooks = async () => {
        try {
          setLoading(true);
          const response = await axios.get("http://localhost:5000/api/books");
          setBooksData(response.data);
        } catch (error) {
          console.error("Error fetching books:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchBooks();
    }
  }, [isLoggedIn]);
  console.log(userId);
  const handleLogin = async (email, password, role) => {
    try {
      const response = await axios.post("http://localhost:5000/api/users/login", { email, password, role });
  
      
      if (response.data.userId) {
        setUserId(response.data.userId);  
        setIsLoggedIn(true);
        setUserEmail(response.data.userEmail);
        setUserRole(response.data.Role);
        console.log(response);
        console.log("Role:",response.data.Role);
      } else {
        console.error("UserId is missing from response.");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Invalid credentials");
    }
  };
  

  const handleSearch = (query) => setSearchQuery(query);


  const handleCheckout = async (bookId) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/books/checkout",
        { userId, bookId }
      );

      alert(response.data.message);

      
      const updatedBooks = booksData.map((book) => {
        if (book.book_id === bookId) {
          return { ...book, count: book.count - 1 }; 
        }
        return book;
      });

      setBooksData(updatedBooks); 

      
      const receiptFile = response.data.receiptPath;
      if (receiptFile) {
          saveAs(`http://localhost:5000${receiptFile}`, "receipt.pdf");
               
      }
    } catch (error) {
      console.error("Error during checkout:", error);
      alert("An error occurred during checkout.");
    }
  };

  const filteredBooks = booksData.filter((book) => {
    const lowerCaseQuery = searchQuery.toLowerCase();
    return (
      book.title.toLowerCase().includes(lowerCaseQuery) ||
      book.author.toLowerCase().includes(lowerCaseQuery)
    );
  });
  

  return (
    <Router>
      <div className="app">
        <Routes>
          <Route
            path="/"
            element={
              !isLoggedIn ? (
                <Login onLogin={handleLogin} />
              ) : userRole =="admin" ? (
                <AdminPage/> 
              ) : (
                <>
                  <SearchBar onSearch={handleSearch} />
                  <div className="content">
                    {loading ? (
                      <p>Loading books...</p>
                    ) : (
                      <BookList
                        books={filteredBooks}
                        handleCheckout={handleCheckout}
                        userId={userId}
                        userEmail={userEmail}
                      />
                    )}
                  </div>
                </>
              )
            }
            
          />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/books/:id"
           element={<BookDetails userId={userId} />} 
          />
          <Route path="/profile" element={<Profile userId={userId} userEmail={userEmail}/>} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
