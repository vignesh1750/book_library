import React, { useState } from "react";
import "./HelpAndSupport.css";

function HelpAndSupport() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [responseMessage, setResponseMessage] = useState("");

  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    setTimeout(() => {
      setResponseMessage("Thank you for contacting us. We'll get back to you soon.");
      setFormData({ name: "", email: "", message: "" });
    }, 1500);
  };

  return (
    <div className="help-and-support">
      <h1>Help and Support</h1>

      <section className="faq">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-item">
          <h3>How do I borrow a book?</h3>
          <p>
            To borrow a book, simply search for the book you'd like to borrow, and click the "Checkout" button. You must be logged in to borrow books.
          </p>
        </div>
        <div className="faq-item">
          <h3>How do I return a book?</h3>
          <p>
            After you have finished reading a book, go to your account and select the "Return Book" option. You'll need to confirm the return.
          </p>
        </div>
        <div className="faq-item">
          <h3>What do I do if the book is not available?</h3>
          <p>
            You can subscribe to be notified when the book becomes available. You will receive an email when it's ready for checkout.
          </p>
        </div>
      </section>

      <section className="contact-form">
        <h2>Contact Us</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="name">Your Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="email">Your Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="message">Your Message</label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
            />
          </div>
          <button type="submit">Submit</button>
        </form>
        {responseMessage && <p className="response-message">{responseMessage}</p>}
      </section>
    </div>
  );
}

export default HelpAndSupport;
