import React, { useState, useEffect } from "react";
import axios from "axios";

const BookCheckout = ({ userId }) => {
  const [checkoutCode, setCheckoutCode] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [bookId, setBookId] = useState(null);
  const [isCheckoutSuccessful, setIsCheckoutSuccessful] = useState(false);

  
  const fetchCheckoutInfo = async (bookId) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/books/checkout",
        {
          userId,
          bookId,
        }
      );

      
      console.log("Checkout response: ", response.data);

      if (response.data.checkoutCode) {
        setCheckoutCode(response.data.checkoutCode);
        setReceiptUrl(response.data.receiptPath); 
        setIsCheckoutSuccessful(true);
      } else {
        alert("Checkout failed: " + response.data.message);
      }
    } catch (error) {
      console.error("Error during checkout:", error);
      alert("An error occurred during checkout.");
    }
  };

  useEffect(() => {
    const bookIdFromUrl = window.location.pathname.split("/")[2]; 
    setBookId(bookIdFromUrl);
    if (bookIdFromUrl) {
      fetchCheckoutInfo(bookIdFromUrl); 
    }
  }, [userId]);

  return (
    <div>
      <h2>Book Checkout</h2>
      <p>Book ID: {bookId}</p>

      {/* Only show checkout details if checkout is successful */}
      {isCheckoutSuccessful && checkoutCode && (
        <div>
          <p>Your Checkout Code: {checkoutCode}</p>

          {/* Only show receipt download link if receiptUrl is available */}
          {receiptUrl ? (
            <div>
              <p>Download your receipt:</p>
              <a
                href={`http://localhost:5000${receiptUrl}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Download Receipt
              </a>
            </div>
          ) : (
            <p>No receipt URL available.</p>
          )}
        </div>
      )}

      {/* Show loading or error messages if checkout is still in progress or failed */}
      {!isCheckoutSuccessful && <p>Processing checkout...</p>}
    </div>
  );
};

export default BookCheckout;
