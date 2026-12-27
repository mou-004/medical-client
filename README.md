# MediCare Connect – Client

A modern, responsive healthcare appointment and management platform built with React and Vite. MediCare Connect connects patients, doctors, and administrators through a centralized digital healthcare system.

## 🌐 Live Demo

**Live Website:** [Add Your Deployed Website URL]

**Backend API:** [Add Your Backend API URL]

## 🚀 Project Overview

MediCare Connect is designed to simplify healthcare services by digitizing doctor discovery, appointment booking, online payments, and healthcare management.

### User Roles

- **Patient:** Search doctors, book appointments, make payments, view appointment history, and submit reviews.
- **Doctor:** Manage professional profiles, schedules, appointments, and prescriptions.
- **Admin:** Manage users, verify doctors, monitor appointments, and oversee platform activities.

## ✨ Key Features

### 🏠 Public Website
- Modern healthcare-themed homepage.
- Responsive navigation bar and footer.
- Dynamic featured doctors.
- Medical specialization categories.
- Dynamic platform statistics.
- Patient success stories and testimonials.
- About Us and Contact Us pages.

### 🔐 Authentication
- Email and password registration.
- Google authentication.
- Firebase Authentication integration.
- Strong password validation.
- JWT-based session authentication.
- Protected routes and role-based access.

### 👨‍⚕️ Doctor Discovery
- Search doctors by name.
- Filter doctors by specialization.
- Sort by consultation fee.
- Sort by professional experience.
- Sort by highest rating.
- Paginated doctor listings.
- Detailed doctor profile pages.

### 👤 Patient Dashboard
- Dashboard overview.
- Upcoming appointments.
- Appointment history.
- Appointment rescheduling and cancellation.
- Payment history.
- Doctor reviews management.
- Favorite doctors.

### 🩺 Doctor Dashboard
- Dashboard overview.
- Appointment request management.
- Schedule management.
- Patient management.
- Prescription management.
- Professional profile management.
- Consultation fee and availability updates.

### 🛡️ Admin Dashboard
- Dashboard overview and analytics.
- User management.
- Doctor verification and rejection.
- Appointment monitoring.
- Payment record management.
- Doctor performance analytics.

### 💳 Payment Integration
- Stripe Checkout integration.
- Online consultation fee payments.
- Payment status tracking.
- Transaction history.

### 🎨 Additional Features
- Dark and light theme toggle.
- Table and card layout switching.
- Framer Motion animations.
- Recharts analytics.
- Toast notifications.
- Loading states.
- Custom 404 error page.
- Dynamic page titles.
- Responsive dashboard layouts.

## 🛠️ Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS3
- React Router DOM
- Framer Motion
- Recharts
- Lucide React
- React Hot Toast

### Authentication and Backend Integration
- Firebase Authentication
- JWT Authentication
- REST API Integration

### Payment
- Stripe Checkout

## 📁 Project Structure

```text
client/
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   │   └── dashboard/
│   ├── main.jsx
│   ├── shared.jsx
│   ├── style.css
│   └── premium.css
│
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
├── .env.example
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_CLIENT_REPOSITORY_URL
```

### 2. Navigate to the Client Directory

```bash
cd medicare-connect-client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the client root directory.

```env
VITE_API_URL=http://localhost:5000

VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id

VITE_SUPPORT_EMAIL=your_support_email
VITE_FACEBOOK_URL=your_facebook_url
VITE_LINKEDIN_URL=your_linkedin_url
```

Replace the example values with your actual Firebase and backend configuration.

**Important:** Never commit your `.env` file to GitHub.

### 5. Start the Development Server

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5185
```

### 6. Create a Production Build

```bash
npm run build
```

The optimized production files will be generated inside the `dist` directory.

### 7. Preview Production Build

```bash
npm run preview
```

## 🔗 Backend Integration

The frontend communicates with the MediCare Connect backend through REST APIs.

**Backend Technologies:**
- Node.js
- Express.js
- MongoDB
- Mongoose
- Firebase Admin SDK
- JWT
- Stripe

Configure the deployed backend URL using:

```env
VITE_API_URL=https://your-backend-domain.com
```

## 🚀 Deployment

The frontend is configured for deployment on Vercel.

### Vercel Deployment Steps

1. Push the client project to GitHub.
2. Sign in to Vercel.
3. Import your client GitHub repository.
4. Select Vite as the framework preset.
5. Configure the environment variables.
6. Set the build command to `npm run build`.
7. Set the output directory to `dist`.
8. Click Deploy.

The included `vercel.json` provides SPA routing support so application routes can load directly after refreshing the browser.

After deployment, update the backend's `CLIENT_ORIGIN` variable with your Vercel website URL.

## 📱 Responsive Design

MediCare Connect is designed to support:

- Desktop computers.
- Tablets.
- Mobile devices.

The interface uses responsive layouts, consistent typography, accessible navigation, and reusable UI components.

## 🔒 Security

- Firebase-based authentication.
- JWT-secured API communication.
- Protected application routes.
- Role-based dashboard access.
- Environment-based configuration.
- Secure backend communication.

Private credentials and payment secrets must remain on the backend and must never be exposed in frontend environment variables.

## 🎯 Project Objectives

- Digitize healthcare appointment booking.
- Reduce manual appointment management.
- Improve doctor and patient communication.
- Simplify online consultation payments.
- Provide centralized healthcare management.
- Improve the overall healthcare service experience.

## 👨‍💻 Project Information

**Project Name:** MediCare Connect  
**Assignment:** Assignment 10 – CAT-016  
**Project Type:** Hospital Appointment and Healthcare Management System  
**Frontend Framework:** React.js + Vite  
**Backend:** Node.js + Express.js  
**Database:** MongoDB  
**Authentication:** Firebase + JWT  
**Payment Gateway:** Stripe

---

**MediCare Connect – Connecting Patients with Better Healthcare.**
