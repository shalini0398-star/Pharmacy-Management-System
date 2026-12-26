# Pharmacy Management System

A full-stack pharmacy web application built using React.js, Spring Boot, and MySQL.

## Technology Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Vite

### Backend
- Java 17
- Spring Boot
- Spring Data JPA
- Hibernate
- Spring Security
- JWT Authentication
- MySQL
- Razorpay
- Cloudinary

## Project Structure

- `Pharmacy-Frontend-tailwind/Pharmacy-Frontend` – React frontend
- `Pharmacy-Backend` – Spring Boot REST API

## Run Locally

### Backend

From the `Pharmacy-Backend` folder, run:

```bash
./mvnw spring-boot:run
```

### Frontend

From the `Pharmacy-Frontend-tailwind/Pharmacy-Frontend` folder, run:

```bash
npm install
npm run dev
```

Frontend: http://localhost:5173

Backend: http://localhost:8080

## Database

Create a MySQL database named `pharmacy_db`.

Configure your database credentials and API keys in the backend's `application.properties` file.

Never commit real passwords or API secrets to GitHub.
