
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

import Shell from './Shell.jsx';

export default function App() {
    let [user, U] = useState(null);
    let [ready, S] = useState(false);

    async function exchange(f, extra = {}) {
        let a = await api('/auth', 'POST', {
            token: await f.getIdToken(),
            ...extra
        });

        setToken(a.token);
        U(a.user);
    }

    useEffect(
        () => onAuthStateChanged(firebase, async f => {
            try {
                if (f) {
                    if (!sessionStorage.getItem('registerRole')) {
                        await exchange(f);
                    }
                } else {
                    setToken('');
                    U(null);
                }
            } catch (e) {
                err(e);
            } finally {
                S(true);
            }
        }),
        []
    );

    return (
        <C.Provider value={{ user, ready, exchange, U }}>
            <BrowserRouter>
                <Shell />
            </BrowserRouter>
            <Toaster />
        </C.Provider>
    );
}
