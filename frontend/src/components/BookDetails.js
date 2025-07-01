import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import "./BookDetails.css";

const BookDetails = ({ userId }) => {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [message, setMessage] = useState("");
  const [reviews, setReviews] = useState([]);
  const [userRating, setUserRating] = useState(0);
  const [userReview, setUserReview] = useState("");
  const [showAllReviews, setShowAllReviews] = useState(false); 

  
  const currentUserId = userId || localStorage.getItem("userId");

  
  useEffect(() => {
    const fetchBookDetails = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/books/${id}`);
        setBook(response.data);
      } catch (error) {
        console.error("Error fetching book details:", error);
        setMessage("Failed to fetch book details.");
      }
    };

    fetchBookDetails();
  }, [id]);

  
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/books/${id}/reviews`);
        setReviews(response.data);
      } catch (error) {
        console.error("Error fetching reviews:", error);
        setMessage("Failed to fetch reviews.");
      }
    };

    fetchReviews();
  }, [id]);

  
  const handleWishlist = async () => {
    if (!currentUserId) {
      setMessage("User not logged in. Please log in first.");
      return;
    }

    if (!book || !book.book_id) {
      setMessage("Invalid book details. Please try again.");
      return;
    }

    try {
      setMessage("");
      const response = await axios.post(`http://localhost:5000/api/books/wishlist`, {
        userId: currentUserId,
        bookId: book.book_id,
      });
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Error adding to wishlist");
      console.error("Error adding book to wishlist:", error.message);
    }
  };

  
  const handleReviewSubmit = async () => {
    if (!currentUserId) {
      setMessage("User not logged in. Please log in first.");
      return;
    }

    if (userRating < 1 || userRating > 5) {
      setMessage("Please provide a valid rating between 1 and 5.");
      return;
    }

    try {
      const response = await axios.post(`http://localhost:5000/api/books/${id}/reviews`, {
        userId: currentUserId,
        bookId: id,
        rating: userRating,
        reviewText: userReview,
      });
      setMessage(response.data.message);
      setUserRating(0);
      setUserReview("");
      const updatedReviews = await axios.get(`http://localhost:5000/api/books/${id}/reviews`);
      setReviews(updatedReviews.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Error submitting review.");
      console.error("Error submitting review:", error.message);
    }
  };

  
  const toggleShowMore = () => {
    setShowAllReviews(!showAllReviews);
  };

  if (!book) return <p>Loading book details...</p>;

  return (
    <div className="book-details-container">
      <div
        className="book-details"
        style={{
          backgroundImage: book.image_url ? `url(${book.image_url})` : undefined,
        }}
      >
        <h2>{book.title}</h2>
        <p className="info"><strong>Author:</strong> {book.author}</p>
        <p className="info"><strong>Genre:</strong> {book.genre}</p>
        <p className="info"><strong>Description:</strong> {book.description}</p>
        <p className="info"><strong>Available Count:</strong> {book.count}</p>
      </div>
      <div className="wishlist">
        <button onClick={handleWishlist}>Add to Wishlist</button>
      </div>
      {message && (
        <div className={`message ${message.includes("Error") ? "error" : "success"}`}>
          {message}
        </div>
      )}
      
      <br/><hr/>

      <h3>User Reviews</h3>
      {reviews.length > 0 ? (
        <>
          {reviews.slice(0, showAllReviews ? reviews.length : 2).map((review) => (
            <div key={review.review_id} className="review-card">
              <p><strong>Rating:</strong> {review.rating}/5</p>
              <p><strong>Review:</strong> {review.review_text}</p>
              <p><em>By User {review.user_id}</em></p>
              <p><small>{new Date(review.created_at).toLocaleString()}</small></p>
            </div>
          ))}
          {reviews.length > 2 && (
            <button className="show-more-btn" onClick={toggleShowMore}>
              {showAllReviews ? "Show Less" : "Show More"}
            </button>
          )}
        </>
      ) : (
        <p>No reviews yet. Be the first to review!</p>
      )}

      <div className="review-form">
        <h3>Leave a Review</h3>
        <input
          type="number"
          placeholder="Rating (1-5)"
          value={userRating}
          onChange={(e) => setUserRating(Number(e.target.value))}
          min="1"
          max="5"
        />
        <textarea
          placeholder="Write your review here"
          value={userReview}
          onChange={(e) => setUserReview(e.target.value)}
        ></textarea>
        <button onClick={handleReviewSubmit}>Submit Review</button>
      </div>
    </div>
  );
};

export default BookDetails;
