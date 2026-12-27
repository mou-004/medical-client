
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

export const firebase = getAuth(
    initializeApp({
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID
    })
);

let token = '';

export async function api(path, method = 'GET', body) {
    let r = await fetch(
        (import.meta.env.VITE_API_URL || 'http://localhost:5000') + path,
        {
            method,
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token
            },
            body: body ? JSON.stringify(body) : undefined
        }
    );

    let j = await r.json();

    if (!r.ok) {
        throw Error(j.error || 'Request failed');
    }

    return j;
}

export const C = createContext();

export const use = () => useContext(C);

export const err = e => toast.error(e.message);

export function useData(path, initial) {
    let [data, set] = useState(initial);
    let [loading, L] = useState(true);
    let [error, E] = useState(null);

    const reload = () => {
        L(true);
        E(null);

        return api(path)
            .then(set)
            .catch(e => {
                E(e);
                err(e);
            })
            .finally(() => L(false));
    };

    useEffect(() => {
        reload();
    }, [path]);

    return [data, reload, loading, error];
}

export function setToken(v) {
    token = v;
}
