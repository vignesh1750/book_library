import React, { useState, useEffect } from "react";
import axios from "axios";

const ParentComponent = () => {
  const [books, setBooks] = useState([]);
  const [checkoutCode, setCheckoutCode] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");

  const handleCheckout = async (bookId) => {
    try {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        alert("You must be logged in to checkout a book.");
        return;
      }

      const response = await axios.post("/api/books/checkout", {
        userId,
        bookId,
      });

      const { checkoutCode, receiptPath } = response.data;
      setCheckoutCode(checkoutCode);
      setReceiptUrl(receiptPath);
      alert(`Book checked out successfully! Checkout Code: ${checkoutCode}`);
    } catch (error) {
      console.error("Error during checkout:", error);
      alert("Error during checkout. Please try again.");
    }
  };

  return (
    <div>
      <h1>Available Books</h1>
      <ul>
        {books.map((book) => (
          <li key={book.id}>
            <h2>{book.title}</h2>
            <p>{book.author}</p>
            <button onClick={() => handleCheckout(book.id)}>Checkout</button>
          </li>
        ))}
      </ul>
      {checkoutCode && (
        <div>
          <p>Your Checkout Code: {checkoutCode}</p>
          {receiptUrl && (
            <a href={receiptUrl} target="_blank" rel="noopener noreferrer">
              Download Receipt
            </a>
          )}
        </div>
      )}
    </div>
  );
};
export default ParentComponent;
