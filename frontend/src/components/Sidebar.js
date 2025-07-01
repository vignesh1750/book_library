// src/components/Sidebar.js

import React from "react";
import "./Sidebar.css";

const Sidebar = ({ onSelectCategory, selectedGenre }) => {
  const categories = [
    "All",
    "Classic",
    "Dystopian",
    "Romance",
    "Fantasy",
    "Adventure",
    "Fiction",
  ];

  return (
    <div className="sidebar">
      <h3>Categories</h3>
      <ul>
        {categories.map((category) => (
          <li
            key={category}
            className={selectedGenre === category ? "active" : ""}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;
