import React, {
    useState,
    useEffect,
    createContext,
    useContext
} from 'react';

import { createRoot } from 'react-dom/client';

import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    NavLink,
    useNavigate,
    useParams,
    Navigate,
    useLocation
} from 'react-router-dom';

import { initializeApp } from 'firebase/app';

import {
    getAuth,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    signOut,
    updateProfile
} from 'firebase/auth';

import { motion } from 'framer-motion';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

import toast, { Toaster } from 'react-hot-toast';

import {
    firebase,
    api,
    C,
    use,
    err,
    useData,
    setToken
} from '../shared.jsx';

import AccountNav from "../components/AccountNav.jsx";
import Footer from "../components/Footer.jsx";

import Home from "./Home.jsx";
import Doctors from "./Doctors.jsx";
import Doctor from "./Doctor.jsx";
import Info from "./Info.jsx";
import Login from "./Login.jsx";
import Guard from "./Guard.jsx";
import Profile from "./Profile.jsx";
import Dashboard from "./Dashboard.jsx";

import OverviewPage from "./dashboard/overview.jsx";
import AppointmentsPage from "./dashboard/appointments.jsx";
import PaymentsPage from "./dashboard/payments.jsx";
import ReviewsPage from "./dashboard/reviews.jsx";
import PrescriptionsPage from "./dashboard/prescriptions.jsx";
import SchedulePage from "./dashboard/schedule.jsx";
import UsersPage from "./dashboard/users.jsx";
import DoctorsPage from "./dashboard/doctors.jsx";
import AnalyticsPage from "./dashboard/analytics.jsx";
import ProfilePage from "./dashboard/profile.jsx";

export default function Shell() {
    let { user } = use();
    let loc = useLocation();

    useEffect(() => {
        document.body.classList.toggle(
            "dark",
            localStorage.getItem("mc-theme") === "dark"
        );
    }, []);

    useEffect(() => {
        document.title = ({
            "/": "Home",
            "/login": "Sign in",
            "/register": "Create account",
            "/about": "About us",
            "/contact": "Contact us",
            "/doctors": "Find doctors",
            "/profile": "My profile"
        }[loc.pathname] || (
            loc.pathname.startsWith("/doctors/")
                ? "Doctor details"
                : loc.pathname.startsWith("/dashboard")
                    ? "Dashboard"
                    : "Page not found"
        )) + " | MediCare Connect";

        window.scrollTo(0, 0);
    }, [loc.pathname]);

    return (
        <>
            <AccountNav />

            <Routes>
                <Route path="/" element={<Home />} />

                <Route path="/doctors" element={<Doctors />} />

                <Route path="/doctors/:id" element={<Doctor />} />

                <Route path="/about" element={<Info />} />

                <Route path="/contact" element={<Info contact />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Login register />} />

                <Route
                    path="/dashboard"
                    element={
                        <Guard>
                            <DashboardRedirect />
                        </Guard>
                    }
                />

                <Route
                    path="/dashboard/:role/:section"
                    element={
                        <Guard>
                            <DashboardRoute />
                        </Guard>
                    }
                />

                <Route
                    path="/dashboard/:role"
                    element={
                        <Guard>
                            <DashboardRoute />
                        </Guard>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <Guard>
                            <Profile />
                        </Guard>
                    }
                />

                <Route
                    path="*"
                    element={
                        <main className="center">
                            <svg
                                width="220"
                                height="150"
                                viewBox="0 0 220 150"
                                role="img"
                                aria-label="Missing medical record illustration"
                            >
                                <rect
                                    x="55"
                                    y="15"
                                    width="110"
                                    height="120"
                                    rx="12"
                                    fill="#e4eee7"
                                    stroke="#235344"
                                    strokeWidth="3"
                                />

                                <path
                                    d="M90 48h40M110 28v40M75 85h70M75 100h50"
                                    stroke="#235344"
                                    strokeWidth="5"
                                    strokeLinecap="round"
                                />

                                <circle
                                    cx="165"
                                    cy="115"
                                    r="25"
                                    fill="#ad8750"
                                />

                                <path
                                    d="m154 104 22 22m0-22-22 22"
                                    stroke="white"
                                    strokeWidth="4"
                                />
                            </svg>

                            <div className="error-symbol">404</div>

                            <h1>Page not found</h1>

                            <p>We couldn't find that page.</p>

                            <Link className="btn" to="/">
                                Back home
                            </Link>
                        </main>
                    }
                />
            </Routes>

            {!loc.pathname.startsWith("/dashboard") && <Footer />}
        </>
    );
}

function DashboardRedirect() {
    const { user } = use();
    const loc = useLocation();

    return (
        <Navigate
            replace
            to={`/dashboard/${user.role}/overview${loc.search}`}
        />
    );
}

function DashboardRoute() {
    const { user } = use();
    const { role, section = "overview" } = useParams();

    const allowed = {
        patient: [
            "overview",
            "appointments",
            "payments",
            "reviews",
            "prescriptions",
            "favorites",
            "profile"
        ],
        doctor: [
            "overview",
            "appointments",
            "reviews",
            "prescriptions",
            "schedule",
            "profile"
        ],
        admin: [
            "overview",
            "appointments",
            "payments",
            "users",
            "doctors",
            "analytics",
            "profile"
        ]
    };

    if (role !== user.role || !allowed[role]?.includes(section)) {
        return <Navigate replace to="/dashboard" />;
    }

    const Page = dashboardPages[section];

    return <Page />;
}

const dashboardPages = {
    favorites: () => <Dashboard tab="Favorites" />,
    overview: OverviewPage,
    appointments: AppointmentsPage,
    payments: PaymentsPage,
    reviews: ReviewsPage,
    prescriptions: PrescriptionsPage,
    schedule: SchedulePage,
    users: UsersPage,
    doctors: DoctorsPage,
    analytics: AnalyticsPage,
    profile: ProfilePage
};
