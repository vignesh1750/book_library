import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./Profile.css"; 

const API_URL = "http://localhost:5000/api";

const Profile = ({ userId, userEmail }) => {
  const [profileData, setProfileData] = useState({});
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        
        const profileResponse = await axios.get(`${API_URL}/users/profile/${userId}`);
        setProfileData(profileResponse.data);

        
        const wishlistResponse = await axios.get(`${API_URL}/users/wishlist/${userId}`);
        setWishlist(wishlistResponse.data);
      } catch (error) {
        console.error("Error fetching profile or wishlist data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchProfileData();
    }
  }, [userId]); 

  const handleCheckout = async (bookId) => {
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/books/checkout`, { userId, bookId });
      console.log(response.data); 
      alert(response.data.message);

      
      const updatedWishlist = await axios.get(`${API_URL}/users/wishlist/${userId}`);
      setWishlist(updatedWishlist.data);
    } catch (error) {
      console.error("Error checking out book:", error);
      alert("An error occurred while checking out the book.");
    } finally {
      setLoading(false);
    }
  };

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

  const handleReturn = async (bookId) => {
    try {
      const response = await axios.post(`${API_URL}/books/return`, { userId, bookId });
      console.log(response.data); 
      alert(response.data.message);

      
      const updatedProfile = await axios.get(`${API_URL}/users/profile/${userId}`);
      setProfileData(updatedProfile.data);
    } catch (error) {
      console.error("Error returning book:", error);
      alert("An error occurred while returning the book.");
    }
  };


  const handleRemoveFromWishlist = async (bookId) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/users/wishlist/remove`, { userId, bookId });
      console.log(response.data);
      if (response.data.success) {
        console.log("Book removed from wishlist!");
        const updatedWishlist = await axios.get(`${API_URL}/users/wishlist/${userId}`);
        setWishlist(updatedWishlist.data);
      } else {
        console.log("Error removing book from wishlist.");
      }
    } catch (error) {
      console.error("Error removing book from wishlist:", error);
      console.log("An error occurred while removing the book from your wishlist.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading profile...</div>;

  const { name = "N/A", email = "N/A", total_fine = 0, books_checked_out = [] } = profileData;

  return (
    <div className="profile-page-container">
      {/* First Column: User Profile */}
      <div className="profile-column">
        <h2>Profile</h2>
        <div className="user-info">
          <p><strong>Name:</strong> {name}</p>
          <p><strong>Email:</strong> {email}</p>
          <p className="total-fine"><strong>Total Fine:</strong>Rs.{total_fine}</p>
        </div>
      </div>

      {/* Second Column: Checked Out Books */}
      <div className="checkout-column">
  <h2>Books Checked Out</h2>
  {books_checked_out.length > 0 ? (
    <div className="books-container">
      {books_checked_out.map((book) => (
        <div key={book.book_id} className="Book-checkout-card">
          <div className="Book-details">
            <p className="Book-title"><strong>Title:</strong> {book.title}</p>
            <p><strong>Author:</strong> {book.author}</p>
            <p><strong>Due Date:</strong> {new Date(book.due_date).toLocaleDateString()}</p>
            <p><strong>Fine:</strong> Rs.{book.fine_amount}</p>
            <p>
              <strong>Status:</strong>{" "}
              <span className={book.is_returned ? "returned" : "not-returned"}>
                {book.is_returned ? "Returned" : "Not Returned"}
              </span>
            </p>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p>No books currently checked out.</p>
  )}
</div>



      {/* Third Column: Wishlist */}
      <div className="wishlist-column">
        <h2>Wishlist</h2>
        {wishlist.length > 0 ? (
          <div className="wishlist-container">
            {wishlist.map((book) => (
              <div key={book.book_id} className="wishlist-card">
                <div className="wishlist-details">
                  <p className="book-title"><strong>Title:</strong> {book.title}</p>
                  <p><strong>Author:</strong> {book.author}</p>
                  <p><strong>Genre:</strong> {book.genre}</p>
                  <p>{book.description}</p>
                  <div className="action-buttons">
                    <Link to={`/books/${book.book_id}`} className="button-link">
                      <button className="details-button">Book Details</button>
                    </Link>
                    
                    
                    {book.count > 0 ? (
                      <button
                        className="checkout-button"
                        onClick={() => handleCheckout(book.book_id)}
                      >
                        Checkout
                      </button>
                    ) : (
                      <button
                        className="subscribe-button"
                        onClick={() => subscribeToBook(book.book_id, userEmail)}
                      >
                        Subscribe
                      </button>
                    )}

                    <button
                      className="remove-button"
                      onClick={() => handleRemoveFromWishlist(book.book_id)}
                    >
                      Remove from Wishlist
                    </button>

                    <hr/>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-wishlist-container">No books in wishlist.</p>
        )}
      </div>
    </div>
  );
};

export default Profile;
