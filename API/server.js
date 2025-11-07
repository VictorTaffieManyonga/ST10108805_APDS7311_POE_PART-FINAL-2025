const fs = require("fs");
const http = require("http");
const https = require("https");
const express = require("express");
const bcrypt = require("bcrypt");
const helmet = require("helmet");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

/*
  IMPORTANT CHANGE (added):
  - This project previously used Firebase Admin / Firestore for persistence.
  - Per request, the app is now prepared to use MongoDB (via Mongoose).
  - We do NOT commit real credentials here. Provide a URI via the
    MONGODB_URI environment variable or replace the placeholder below.

  Example .env (create API/.env and put your real password there):
    MONGODB_URI=mongodb+srv://st10108805-VICTOR:<db_password>@backend.jkd9n1z.mongodb.net/myDatabase?retryWrites=true&w=majority

  The code will attempt to connect automatically if MONGODB_URI is set.
  If you prefer to use a hard-coded string (not recommended), put it
  in the environment or replace the placeholder only locally.
*/

app.use(helmet());
app.use(cors());
app.use(express.json());

// Load Mongoose models so endpoints can use them
const User = require("./models/User");
const Payment = require("./models/Payment");

// Connect to MongoDB if a URI is supplied. Skip and warn otherwise.
const mongoUri = process.env.MONGODB_URI || "";
if (mongoUri && !mongoUri.includes("<db_password>")) {
  mongoose
    .connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("MongoDB connection error:", err));
} else {
  console.warn(
    "MONGODB_URI not set or contains placeholder <db_password>. No DB connection established.\n" +
      "Set MONGODB_URI in API/.env (recommended) with your full connection string to enable DB access."
  );
}

app.post("/api/auth/register", async (req, res) => {
  // Register using Mongoose User model.
  const { username, id, accountNumber, password, userType } = req.body;

  if (!username || !id || !accountNumber || !password || !userType) {
    return res.status(400).json({
      message: "Full Name, ID, Account Number, Password, and User Type are required",
    });
  }

  try {
    // Check for existing user by id, accountNumber or username
    const existing = await User.findOne({
      $or: [{ id }, { accountNumber }, { username }],
    }).exec();

    if (existing) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      username,
      id,
      accountNumber,
      password: hashedPassword,
      userType,
    });

    await newUser.save();
    console.log(`User ${username} registered successfully`);

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({ message: "Error registering user" });
  }
});



app.post("/api/auth/login", async (req, res) => {
  const { accountNumber, username, password } = req.body;

  if (!accountNumber || !username || !password) {
    return res.status(400).json({
      message: "Account Number, Username, and Password are required.",
    });
  }

  try {
    const user = await User.findOne({
      accountNumber,
      username,
    }).exec();

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials. User not found." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(400).json({ message: "Invalid credentials. Incorrect password." });
    }

    res.status(200).json({ message: "Login successful", userType: user.userType, id: user.id });
  } catch (error) {
    console.error("Error logging in:", error);
    return res.status(500).json({ message: "Error logging in" });
  }
});

app.post("/api/payment", async (req, res) => {
  // Create a Payment document in MongoDB using the Payment model.
  const { amount, currency, provider, swiftCode } = req.body;
  const payerAccountNumber = req.headers["account-number"];

  if (!amount || !currency || !provider || !payerAccountNumber || !swiftCode) {
    return res.status(400).json({ message: "All fields are required." });
  }

  if (amount <= 0) {
    return res.status(400).json({ message: "Amount must be a positive number." });
  }

  if (!/^\d+$/.test(payerAccountNumber)) {
    return res.status(400).json({ message: "Account number must be numeric." });
  }

  if (!(swiftCode.length >= 8 && swiftCode.length <= 11)) {
    return res.status(400).json({ message: "SWIFT code must be between 8 and 11 characters." });
  }

  const transactionId = `TXN${Date.now()}`;

  try {
    // Ensure payer exists
    const payer = await User.findOne({ accountNumber: payerAccountNumber }).exec();
    if (!payer) return res.status(404).json({ message: "User not found." });

    const payment = new Payment({
      amount,
      currency,
      provider,
      accountNumber: payerAccountNumber,
      swiftCode,
      approved: false,
      createdAt: new Date(),
      transactionId,
    });

    await payment.save();

    console.log(`Payment for accountNumber ${payerAccountNumber} processed:`, payment);

    res.status(201).json({ message: "Payment processed successfully.", transactionId });
  } catch (error) {
    console.error("Error processing payment:", error);
    res.status(500).json({ message: "Error processing payment" });
  }
});

app.get("/api/payments/:accountNumber", async (req, res) => {
  const { accountNumber } = req.params;

  try {
    const payments = await Payment.find({ accountNumber }).exec();
    if (!payments || payments.length === 0) {
      return res.status(404).json({ message: "No payments found for this account." });
    }
    res.status(200).json(payments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error retrieving payments" });
  }
});

app.get("/api/payments", async (req, res) => {
  try {
  const payments = await Payment.find({}).exec();
  if (!payments || payments.length === 0) return res.status(404).json({ message: "No payments found." });
  res.status(200).json(payments);
  } catch (error) {
  console.error("Error retrieving payments:", error);
  res.status(500).json({ message: "Error retrieving payments" });
  }
});


app.patch("/api/approve/:transactionId", async (req, res) => {
  const { transactionId } = req.params;
  const { approved } = req.body;

  try {
    // Update the Payment document with matching transactionId
    const payment = await Payment.findOneAndUpdate(
      { transactionId },
      { approved },
      { new: true }
    ).exec();

    if (!payment) return res.status(404).json({ message: "Payment not found." });

    res.status(200).json({ message: "Payment status updated successfully.", payment });
  } catch (error) {
    console.error("Error updating payment status:", error);
    res.status(500).json({ message: "Error updating payment status." });
  }
});

// Allow configurable ports and fallback for development so users can run locally without privileged ports.
const HTTPS_PORT = process.env.HTTPS_PORT || (process.env.NODE_ENV === 'development' ? 8443 : 443);
const HTTP_PORT = process.env.HTTP_PORT || (process.env.NODE_ENV === 'development' ? 8080 : 180);

let startedHttps = false;
try {
  const privateKey = fs.readFileSync("./server.key", "utf8");
  const certificate = fs.readFileSync("./server.crt", "utf8");
  const credentials = { key: privateKey, cert: certificate };
  https.createServer(credentials, app).listen(HTTPS_PORT, () => {
    console.log(`HTTPS Server running on port ${HTTPS_PORT}`);
    startedHttps = true;
  });
} catch (err) {
  console.warn("TLS cert/key not found or unreadable, skipping HTTPS server. Error:", err.message);
}

// If HTTPS was started, keep the redirect middleware. If not, skip redirect to allow testing HTTP only.
if (startedHttps) {
  app.use((req, res, next) => {
    if (req.secure) return next();
    res.redirect(`https://${req.headers.host}${req.url}`);
  });
}

http.createServer(app).listen(HTTP_PORT, () => {
  console.log(`HTTP Server running on port ${HTTP_PORT}${startedHttps ? ', redirecting to HTTPS' : ''}`);
});
