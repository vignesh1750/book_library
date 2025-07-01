const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cron = require("node-cron");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const nodemailer = require("nodemailer");
const app = express();
const port = 5000;
const multer = require("multer");

const SECRET_KEY = "your_secret_key";

app.use(cors());
app.use(express.json());
const imageDirectory = path.join(__dirname, "images");
if (!fs.existsSync(imageDirectory)) {
  fs.mkdirSync(imageDirectory);
}

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "subi@180205_",
  database: "library",
});

db.connect((err) => {
  if (err) {
    console.error("Database connection failed:", err.stack);
    return;
  }
  console.log("Connected to the database.");
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imageDirectory);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

//add admin
app.post("/api/books/add", upload.single("image"), (req, res) => {
  const { title, author, genre, description, count } = req.body;
  const image_url = req.file ? req.file.filename : null;

  const query = `
    INSERT INTO books (title, author, genre, description, count, image_url)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [title, author, genre, description, count, image_url],
    (err, result) => {
      if (err) {
        console.error("SQL Error:", err.message);
        return res
          .status(500)
          .json({ error: "Error adding book: " + err.message });
      }
      res.status(201).json({ message: "Book added successfully!" });
    }
  );
});

app.get("/api/books/images/:filename", (req, res) => {
  const imagePath = path.join(imageDirectory, req.params.filename);
  if (fs.existsSync(imagePath)) {
    res.sendFile(imagePath);
  } else {
    res.status(404).json({ error: "Image not found" });
  }
});

//delete admin
app.delete("/api/books/delete/:bookId", async (req, res) => {
  try {
    const { bookId } = req.params;

    const deleteSubscriptionsQuery =
      "DELETE FROM subscriptions WHERE book_id = ?";
    await new Promise((resolve, reject) => {
      db.query(deleteSubscriptionsQuery, [bookId], (err) => {
        if (err) {
          console.error("Error deleting subscriptions:", err);
          return reject(
            res
              .status(500)
              .json({ error: "Error deleting related subscriptions" })
          );
        }
        resolve();
      });
    });

    const deleteBookQuery = "DELETE FROM books WHERE book_id = ?";
    db.query(deleteBookQuery, [bookId], (err) => {
      if (err) {
        console.error("Error deleting book:", err);
        return res.status(500).json({ error: "Error deleting book" });
      }
      res.status(200).json({ message: "Book deleted successfully" });
    });
  } catch (error) {
    console.error("Unexpected error:", error);
    res.status(500).json({ error: "Server error, please try again later" });
  }
});

app.get("/api/users/search", (req, res) => {
  const searchQuery = req.query.query ? `%${req.query.query}%` : "%";
  const query = `
    SELECT * FROM users 
    WHERE name LIKE ? OR email LIKE ? OR user_id LIKE ?
  `;
  db.query(query, [searchQuery, searchQuery, searchQuery], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get("/api/books", (req, res) => {
  db.query("SELECT * FROM books", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get("/api/books/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT book_id, title, author, genre, description, count, image_url FROM books WHERE book_id = ?",
    [id],
    (err, results) => {
      if (err) {
        console.error("Error fetching book details:", err.message);
        return res.status(500).json({ error: "Database error" });
      }
      if (results.length === 0) {
        return res.status(404).json({ error: "Book not found" });
      }
      res.json(results[0]);
    }
  );
});

//wishlist
app.post("/api/books/wishlist", async (req, res) => {
  const { userId, bookId } = req.body;

  if (!userId || !bookId) {
    console.error("Missing userId or bookId in the request body.");
    return res
      .status(400)
      .json({ message: "User ID and Book ID are required" });
  }

  try {
    console.log(
      `Checking if book is already in wishlist. userId: ${userId}, bookId: ${bookId}`
    );

    const [existingEntry] = await db
      .promise()
      .query("SELECT * FROM wishlists WHERE user_id = ? AND book_id = ?", [
        userId,
        bookId,
      ]);

    if (existingEntry.length > 0) {
      console.log("Book already exists in wishlist:", existingEntry);
      return res
        .status(200)
        .json({ message: "This book is already in your wishlist." });
    }

    const [result] = await db
      .promise()
      .query("INSERT INTO wishlists (user_id, book_id) VALUES (?, ?)", [
        userId,
        bookId,
      ]);

    console.log("Book added to wishlist successfully:", result);
    res.status(200).json({ message: "Book added to wishlist successfully!" });
  } catch (error) {
    console.error("Error adding book to wishlist:", error);
    res
      .status(500)
      .json({ message: "Error adding book to wishlist", error: error.message });
  }
});

app.get("/api/users/wishlist/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const [wishlist] = await db
      .promise()
      .query(
        "SELECT books.book_id, books.title, books.author,books.count,books.genre FROM books INNER JOIN wishlists ON books.book_id = wishlists.book_id WHERE wishlists.user_id = ?",
        [userId]
      );
    res.json(wishlist);
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    res.status(500).json({ message: "Error fetching wishlist" });
  }
});

app.post("/api/users/wishlist/remove", async (req, res) => {
  try {
    const { userId, bookId } = req.body;
    console.log("Received userId:", userId, "bookId:", bookId);

    const query = "DELETE FROM wishlists WHERE user_id = ? AND book_id = ?";
    db.execute(query, [userId, bookId], (err, result) => {
      if (err) {
        console.error("Error executing query:", err);
        return res.status(500).json({ error: "Server error" });
      }
      console.log("Delete result:", result);
      if (result.affectedRows > 0) {
        return res.json({
          success: true,
          message: "Book removed from wishlist.",
        });
      } else {
        return res.status(400).json({ error: "Book not found in wishlist." });
      }
    });
  } catch (error) {
    console.error("Unexpected error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

//reviews
app.get("/api/books/:bookId/reviews", async (req, res) => {
  const { bookId } = req.params;
  try {
    const [reviews] = await db
      .promise()
      .query(
        "SELECT * FROM reviews WHERE book_id = ? ORDER BY created_at DESC",
        [bookId]
      );
    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reviews." });
  }
});

app.post("/api/books/:bookId/reviews", async (req, res) => {
  const { userId, rating, reviewText } = req.body;
  const { bookId } = req.params;
  try {
    await db
      .promise()
      .query(
        "INSERT INTO reviews (user_id, book_id, rating, review_text, created_at) VALUES (?, ?, ?, ?, NOW())",
        [userId, bookId, rating, reviewText]
      );
    res.status(201).json({ message: "Review submitted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit review." });
  }
});

//signup
app.post("/api/users/signup", async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role],
      (err) => {
        if (err) return res.status(400).json({ error: "Signup failed" });
        res.json({ message: "User registered successfully" });
      }
    );
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

//login
app.post("/api/users/login", (req, res) => {
  const { email, password, role } = req.body;
  console.log("👤 Role entered:", role);

  db.query(
    "SELECT * FROM users WHERE email = ? AND role = ?",
    [email, role],
    async (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });
      if (results.length === 0)
        return res.status(401).json({ error: "Invalid credentials" });

      const user = results[0];

      console.log("🔐 Stored hashed password from DB:", user.password);
      console.log("🔑 Password entered by user:", password);
      console.log("📚 Type of password entered:", typeof password);

      // 🔧 Generate hash for "1111" and print it
      const testHash = await bcrypt.hash("1111", 10);
      console.log("🧪 Bcrypt hash for '1111' (generated now):", testHash);

      const validPassword = await bcrypt.compare(
        password.toString(),
        user.password
      );

      console.log("✅ Password comparison result:", validPassword);

      if (!validPassword)
        return res.status(401).json({ error: "Invalid credentials" });

      console.log("🎉 Password matched. Proceeding to generate token...");

      const token = jwt.sign(
        { id: user.user_id, role: user.role },
        SECRET_KEY,
        { expiresIn: "1h" }
      );

      res.json({
        message: "Login successful",
        token,
        userId: user.user_id,
        userEmail: user.email,
        Role: user.role,
      });
    }
  );
});

//checkout
app.post("/api/books/checkout", async (req, res) => {
  const { userId, bookId } = req.body;
  try {
    const [book] = await db
      .promise()
      .query("SELECT title, count FROM books WHERE book_id = ?", [bookId]);
    if (book.length === 0 || book[0].count < 1) {
      return res.status(400).json({ message: "Book not available" });
    }
    await db
      .promise()
      .query("UPDATE books SET count = count - 1 WHERE book_id = ?", [bookId]);
    const checkoutDate = new Date();
    const dueDate = new Date(checkoutDate);
    dueDate.setDate(dueDate.getDate() + 15);
    const checkoutCode = Math.floor(100000 + Math.random() * 900000);
    await db
      .promise()
      .query(
        `INSERT INTO bookcheckouts (user_id, book_id, checkout_date, due_date, fine_amount, receipt_id) VALUES (?, ?, ?, ?, 0, ?)`,
        [userId, bookId, checkoutDate, dueDate, checkoutCode]
      );
    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
      info: {
        Title: "Book Checkout Receipt",
        Author: "Library System",
      },
    });

    const receiptPath = path.join(__dirname, "receipts", `${checkoutCode}.pdf`);
    fs.mkdirSync(path.dirname(receiptPath), { recursive: true });
    doc.pipe(fs.createWriteStream(receiptPath));

    const primaryColor = "#1D3557";
    const secondaryColor = "#457B9D";
    const textColor = "#333";

    doc
      .fillColor(primaryColor)
      .fontSize(24)
      .font("Helvetica-Bold")
      .text("Library Book Checkout Receipt", { align: "center" })
      .moveDown(0.5);

    doc.moveTo(40, 80).lineTo(550, 80).lineWidth(1).stroke(secondaryColor);

    doc
      .moveDown(1)
      .fontSize(14)
      .fillColor(textColor)
      .font("Helvetica")
      .text(`Receipt ID: `, { continued: true })
      .font("Helvetica-Bold")
      .text(`${checkoutCode}`)
      .moveDown(0.3)
      .font("Helvetica")
      .text(`User ID: `, { continued: true })
      .font("Helvetica-Bold")
      .text(`${userId}`)
      .moveDown(0.3)
      .font("Helvetica")
      .text(`Book Title: `, { continued: true })
      .font("Helvetica-Bold")
      .text(`${book[0].title || "N/A"}`)
      .moveDown(0.3)
      .font("Helvetica")
      .text(`Book ID: `, { continued: true })
      .font("Helvetica-Bold")
      .text(`${bookId}`)
      .moveDown(0.3)
      .font("Helvetica")
      .text(`Checkout Date: `, { continued: true })
      .font("Helvetica-Bold")
      .text(`${checkoutDate.toLocaleDateString()}`)
      .moveDown(0.3)
      .font("Helvetica")
      .text(`Due Date: `, { continued: true })
      .font("Helvetica-Bold")
      .text(`${dueDate.toLocaleDateString()}`);

    doc
      .moveDown(0.5)
      .font("Helvetica")
      .text(`Fine Amount (if overdue): `, { continued: true })
      .font("Helvetica-Bold")
      .text(`Rs.0`);

    doc
      .moveTo(40, doc.y + 10)
      .lineTo(550, doc.y + 10)
      .lineWidth(1)
      .stroke(secondaryColor);

    doc
      .moveDown(1)
      .fontSize(10)
      .fillColor("#555")
      .font("Helvetica-Oblique")
      .text(
        "Please return the book on or before the due date to avoid fines.",
        { align: "center" }
      );
    doc.end();

    res.json({
      message: "Book checked out successfully",
      checkoutCode,
      receiptPath: `/api/receipts/${checkoutCode}`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error during checkout" });
  }
});

app.get("/api/checkouts", (req, res) => {
  const query = `
    SELECT c.checkout_id, c.user_id, c.book_id, c.checkout_date, c.due_date, c.return_date, c.fine_amount,
           b.title AS book_title, u.name AS user_name
    FROM bookcheckouts c
    JOIN books b ON c.book_id = b.book_id
    JOIN users u ON c.user_id = u.user_id
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: "Error fetching checkouts" });
    res.json(results);
  });
});

app.get("/api/books", (req, res) => {
  db.query(
    "SELECT book_id, title, author, genre, is_available, description, average_rating, count, image_url FROM books WHERE is_available = 1",
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(results);
    }
  );
});

//subscribe
app.post("/api/books/subscribe", async (req, res) => {
  const { userId, bookId, email } = req.body;
  try {
    const [existingSubscription] = await db
      .promise()
      .query("SELECT * FROM subscriptions WHERE user_id = ? AND book_id = ?", [
        userId,
        bookId,
      ]);

    if (existingSubscription.length > 0) {
      return res
        .status(400)
        .json({ error: "User already subscribed to this book" });
    }

    await db
      .promise()
      .query(
        "INSERT INTO subscriptions (user_id, book_id, email) VALUES (?, ?, ?)",
        [userId, bookId, email]
      );

    res.json({ message: "Subscribed successfully" });
  } catch (error) {
    res.status(500).json({ error: "Subscription failed" });
  }
});

//email
const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  auth: {
    user: "subierode2005@gmail.com",
    pass: "xlwt nfwb gfbd agkp",
  },
  tls: {
    rejectUnauthorized: false,
  },
  port: 587,
});

const notifySubscribers = async (bookId) => {
  const [subscribers] = await db
    .promise()
    .query("SELECT email FROM subscriptions WHERE book_id = ?", [bookId]);
  console.log(bookId);
  if (subscribers.length > 0) {
    subscribers.forEach((subscriber) => {
      const mailOptions = {
        from: "sundaravadivelg.22it@kongu.edu",
        to: subscriber.email,
        subject: "Book Now Available",
        text: `The book you subscribed to is now available. You can checkout the book.`,
      };

      transporter.sendMail(mailOptions, async (err, info) => {
        if (err) {
          console.error("Error sending email:", err);
        } else {
          await db
            .promise()
            .query("DELETE FROM subscriptions WHERE book_id = ?", [bookId]);
          console.log("Email sent:", info.response);
        }
      });
    });
  } else {
    console.log("No subscribers for this book.");
  }
};

app.use("/api/receipts", express.static(path.join(__dirname, "receipts")));

app.get("/api/receipts/:receiptId", (req, res) => {
  const { receiptId } = req.params;
  const receiptPath = path.join(__dirname, "receipts", `${receiptId}.pdf`);

  console.log("Looking for receipt at:", receiptPath);

  fs.promises
    .access(receiptPath, fs.constants.F_OK)
    .then(() => {
      res.download(receiptPath, `${receiptId}.pdf`, (err) => {
        if (err) {
          console.error("Error downloading the file:", err);
          res.status(500).send("Error downloading the file.");
        }
      });
    })
    .catch((err) => {
      console.log("Receipt not found at:", receiptPath);
      res.status(404).send("Receipt not found.");
    });
});

cron.schedule("0 0 * * *", async () => {
  try {
    await db.promise().query(`
      UPDATE bookcheckouts
      SET fine_amount = DATEDIFF(NOW(), due_date) * 10
      WHERE return_date IS NULL AND NOW() > due_date
    `);
    console.log("Fines updated for overdue books");
  } catch (error) {
    console.error("Error updating fines:", error);
  }
});

app.post("/api/books/return/:checkoutId", async (req, res) => {
  const { bookId } = req.body;
  try {
    const [checkout] = await db
      .promise()
      .query(
        "SELECT checkout_id, due_date FROM bookcheckouts WHERE book_id = ? AND return_date IS NULL",
        [userId, bookId]
      );

    if (!checkout[0])
      return res
        .status(400)
        .json({ error: "No active checkout found for this book" });

    const { checkout_id, due_date } = checkout[0];
    const today = new Date();
    const fine =
      today > new Date(due_date)
        ? Math.floor((today - new Date(due_date)) / (1000 * 60 * 60 * 24)) * 10
        : 0;

    await db
      .promise()
      .query(
        "UPDATE bookcheckouts SET return_date = NOW() WHERE checkout_id = ?",
        [checkout_id]
      );
    await db
      .promise()
      .query("UPDATE books SET count = count + 1 WHERE book_id = ?", [bookId]);
    //notification

    res.json({ message: "Book returned successfully", fine });
  } catch (error) {
    res
      .status(500)
      .json({ error: "An error occurred while returning the book" });
  }
});

app.put("/api/checkouts/return/:checkoutId", async (req, res) => {
  const { checkoutId } = req.params;

  try {
    const [checkout] = await db
      .promise()
      .query(
        "SELECT checkout_id, book_id, due_date FROM bookcheckouts WHERE checkout_id = ? AND return_date IS NULL",
        [checkoutId]
      );

    if (!checkout[0]) {
      return res
        .status(400)
        .json({ error: "No active checkout found for this checkout ID" });
    }

    const { checkout_id, book_id, due_date } = checkout[0];
    const today = new Date();
    let fineAmount = 0;

    if (today > new Date(due_date)) {
      const daysLate = Math.ceil(
        (today - new Date(due_date)) / (1000 * 60 * 60 * 24)
      );
      fineAmount = daysLate * 5;
    }

    await db
      .promise()
      .query(
        "UPDATE bookcheckouts SET return_date = NOW(), fine_amount = ? WHERE checkout_id = ?",
        [fineAmount, checkout_id]
      );

    await db
      .promise()
      .query("UPDATE books SET count = count + 1 WHERE book_id = ?", [book_id]);

    notifySubscribers(book_id);

    res.status(200).json({ message: "Book returned successfully", fineAmount });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "An error occurred while returning the book" });
  }
});

app.get("/api/users/profile/:userId", (req, res) => {
  const { userId } = req.params;

  db.query(
    `
    SELECT users.name, users.email, 
           SUM(IF(bookcheckouts.return_date IS NULL, bookcheckouts.fine_amount, 0)) AS total_fine,
           JSON_ARRAYAGG(
             JSON_OBJECT(
               'book_id', books.book_id,
               'title', books.title,
               'author', books.author,
               'due_date', bookcheckouts.due_date,
               'fine_amount', bookcheckouts.fine_amount,
               'return_date', bookcheckouts.return_date,
               'is_returned', IF(bookcheckouts.return_date IS NULL, 0, 1)
             )
           ) AS books_checked_out
    FROM users
    LEFT JOIN bookcheckouts ON users.user_id = bookcheckouts.user_id
    LEFT JOIN books ON bookcheckouts.book_id = books.book_id
    WHERE users.user_id = ? 
    GROUP BY users.user_id
    `,
    [userId],
    (err, results) => {
      if (err) {
        console.error("Error fetching profile details:", err.message);
        return res.status(500).json({ error: "Database error" });
      }
      if (results.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(results[0]);
    }
  );
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
