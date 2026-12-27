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

import Loading from './Loading.jsx';

export default function Guard({ children }) {
  let { user, ready } = use();

  return !ready ? (
    <Loading />
  ) : user ? (
    children
  ) : (
    <Navigate to="/login" replace />
  );
}
