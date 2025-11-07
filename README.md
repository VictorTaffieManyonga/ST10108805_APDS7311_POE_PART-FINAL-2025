APDS7311 POE Web Application

Student: Victor T. Manyonga (ST10108805)

GitHub Repo Link: https://github.com/VictorTaffieManyonga/ST10108805_APDS7311_POE_PART-FINAL-2025

Video Submission Link: [Insert your video submission link here]

SonarQube: [Insert SonarQube link here, if applicable]

📦 Project Overview

This web application is a full-stack React + Node.js project, using Firebase for the database and a locally run API. The application simulates a simple payment system with two portals: Customer and Employee, including features such as registration, login, payment processing, transaction history, and dark mode support.

🛠️ Running the Program
1️⃣ Clone the Repository
git clone https://github.com/VictorTaffieManyonga/ST10108805_APDS7311_POE_PART-FINAL-2025.git


Open the project in Visual Studio Code.

2️⃣ Install Dependencies

Open an integrated terminal in both the API and Frontend folders, then run:

npm i
npm install firebase-admin
npm install axios

3️⃣ Firebase Private Key

Due to Firebase key security:

A valid Firebase private key must be included in the API folder:

apds-c658e-firebase-adminsdk-6jvhj-f7159291d6.json


Without this file, the API cannot fetch data from Firebase.

Note: The key is provided via VCLearn submission.

4️⃣ Run the API

In the API folder terminal:

node server.js


The API runs locally and connects to Firebase.

5️⃣ Run the Frontend

In the Frontend folder terminal:

npm start


The frontend will run locally and connect to the API.

6️⃣ Troubleshooting SSL / Certificate Issues

If the application cannot fetch API data but Postman works:

Access the API in the browser: https://localhost:443/api/auth/login and trust the certificate.

Install the self-signed certificate:

Double-click server.crt → select Local Machine → Place all certificates in “Trusted Root Certification Authorities”.

Clear browser cache or use an incognito tab.

For Chrome: Run from the application folder:

chrome.exe --ignore-certificate-errors

🧑‍💻 Using the Program
Customer Portal

Register a new account with valid information.

Log in to make payments. Invalid data will prompt correction.

Transaction history is available for each customer.

Optional dark mode toggle switches UI between light and dark modes.

Employee Portal

Employees are pre-registered in the system.

Test login credentials:

{
  "accountNumber":"1234",
  "username":"Test",
  "password":"Password1"
}


Employee dashboard allows approving payments, with the same dark mode toggle.

Approved payments update the Firebase database and enable SWIFT processing.

🔑 Notes

Ensure Firebase private key is correctly added before running the API.

Always run API first, then frontend.

The application is run locally, but database operations are performed via Firebase.

⚡ Summary

This project demonstrates:

Full-stack application design

Authentication and user management

Payment processing and transaction tracking

Dark mode UI toggle

Proper connection to Firebase with secure API calls

📝 Author

Victor T. Manyonga
ST10108805