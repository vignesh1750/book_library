import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./BookList.css";

const API_URL = "http://localhost:5000/api"; 

const BookList = ({ books, handleCheckout, userId, userEmail }) => {
  const [loading, setLoading] = useState(false);

  
  const subscribeToBook = async (bookId, email) => {
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/books/subscribe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, bookId, email }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Subscribed successfully! You will be notified when the book is available.");
      } else {
        
        if (data.error && data.error.includes("already subscribed")) {
          alert("You have already subscribed to this book!");
        } else {
          alert(`Subscription failed: ${data.error}`);
        }
      }
    } catch (error) {
      console.error("Error subscribing:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="book-list">
      {books.map((book, index) => (
        <div key={book.book_id} className="book-card" style={{ "--i": index }}>
          <img src={book.image_url} alt={book.title} className="book-image" />
          <h4>{book.title}</h4>
          

          {/* Get Book Button */}
          <Link to={`/books/${book.book_id}`} className="button-link">
            <button className="get-book-btn">Book Details</button>
          </Link>

          {/* Checkout or Subscribe Button */}
          {book.count > 0 ? (
            <button
              className="checkout-btn"
              onClick={() => handleCheckout(book.book_id)}
            >
              Checkout
            </button>
          ) : (
            <button
              className="subscribe-btn"
              onClick={() => subscribeToBook(book.book_id, userEmail)}
              disabled={loading}
            >
              {loading ? "Subscribing..." : "Subscribe"}
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default BookList;
