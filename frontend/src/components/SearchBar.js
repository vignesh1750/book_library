import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./SearchBar.css";

const SearchBar = ({ onSearch, profileImage }) => { 
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");

  
  const handleChange = (event) => {
    const value = event.target.value;
    setSearchText(value);
    onSearch(value);
  };

  
  const handleProfileClick = () => navigate("/profile");
  const handleHelpClick = () => navigate("/help");
  const handleSupportClick = () => navigate("/support");
  const handleSignOut = () => navigate("/login");

  return (
    <div className="search-bar">
      {/* Search Input */}
      <input
        type="text"
        placeholder="Search for books..."
        value={searchText}
        onChange={handleChange}
        aria-label="Search for books"
      />

      {/* Profile Button with Image */}
      <button 
        className="profile-button" 
        onClick={handleProfileClick} 
        aria-label="Go to Profile"
      >
        {profileImage ? (
          <img src={profileImage} alt="Profile" className="profile-img" />
        ) : (
          "S"
        )}
      </button>

      {/* Dropdown Menu */}
      
    </div>
  );
};

export default SearchBar;
