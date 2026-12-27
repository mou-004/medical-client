
import React, { useEffect, useRef, useState } from 'react';
import {
    Link,
    NavLink,
    useLocation,
    useNavigate
} from 'react-router-dom';

import {
    HeartPulse,
    ChevronDown,
    UserRound,
    LayoutDashboard,
    LogOut,
    Menu,
    X,
    Moon,
    Sun,
    ShieldCheck
} from 'lucide-react';

import { signOut } from 'firebase/auth';
import toast from 'react-hot-toast';
import { firebase, use, err } from '../shared.jsx';

export default function AccountNav() {
    const { user } = use();
    const loc = useLocation();
    const navigate = useNavigate();

    const [open, O] = useState(false);
    const [mobile, M] = useState(false);
    const [confirm, C] = useState(false);
    const [busy, B] = useState(false);
    const [dark, D] = useState(localStorage.getItem('mc-theme') === 'dark');

    const ref = useRef(null);
    const dialog = useRef(null);

    useEffect(() => {
        O(false);
        M(false);
    }, [loc.pathname]);

    useEffect(() => {
        const close = e => {
            if (!ref.current?.contains(e.target)) O(false);
        };

        document.addEventListener('pointerdown', close);

        return () => document.removeEventListener('pointerdown', close);
    }, []);

    useEffect(() => {
        document.body.classList.toggle('dark', dark);
        localStorage.setItem('mc-theme', dark ? 'dark' : 'light');
    }, [dark]);

    useEffect(() => {
        if (confirm) dialog.current?.showModal();
        else dialog.current?.close();
    }, [confirm]);

    async function logout() {
        B(true);

        try {
            await signOut(firebase);
            C(false);
            O(false);
            navigate('/');
            toast.success('Signed out successfully');
        } catch (e) {
            err(e);
        } finally {
            B(false);
        }
    }

    const links = [
        ['/', 'Home'],
        ['/doctors', 'Find doctors'],
        ['/about', 'About us'],
        ['/contact', 'Contact us'],
        ['/dashboard', 'Dashboard']
    ];

    return (
        <>
            <header className="mc-nav">

                <Link className="mc-brand" to="/">
                    <span>
                        <HeartPulse size={25} />
                    </span>

                    <div>
                        MediCare<b>Connect</b>
                        <small>CARE WITHOUT BARRIERS</small>
                    </div>
                </Link>

                <nav className={mobile ? 'mc-links is-open' : 'mc-links'}>
                    {links.map(([p, n]) => (
                        <NavLink
                            end={p === '/'}
                            key={p}
                            to={p}
                        >
                            {n}
                        </NavLink>
                    ))}
                </nav>

                <div className="mc-nav-actions">

                    <button
                        className="mc-icon"
                        aria-label="Toggle theme"
                        onClick={() => D(!dark)}
                    >
                        {dark ? <Sun size={19} /> : <Moon size={19} />}
                    </button>

                    {user ? (
                        <div className="mc-account" ref={ref}>

                            <button
                                className="mc-account-trigger"
                                aria-expanded={open}
                                onClick={() => O(!open)}
                            >
                                <span className="mc-avatar">
                                    {user.photo ? (
                                        <img src={user.photo} alt="" />
                                    ) : (
                                        <UserRound size={19} />
                                    )}
                                </span>

                                <span className="mc-account-name">
                                    <strong>
                                        {user.name || 'My account'}
                                    </strong>
                                    <small>{user.role}</small>
                                </span>

                                <ChevronDown size={16} />
                            </button>

                            {open && (
                                <div
                                    className="mc-menu"
                                    onKeyDown={e => {
                                        if (e.key === 'Escape') O(false);
                                    }}
                                >
                                    <div className="mc-menu-head">
                                        <strong>
                                            {user.name || 'My account'}
                                        </strong>

                                        <small>{user.email}</small>

                                        <span>
                                            <ShieldCheck size={14} />
                                            {user.role} account
                                        </span>
                                    </div>

                                    <Link to="/profile">
                                        <UserRound size={18} />
                                        My profile
                                    </Link>

                                    <Link to="/dashboard">
                                        <LayoutDashboard size={18} />
                                        Dashboard
                                    </Link>

                                    <button
                                        className="mc-signout"
                                        onClick={() => {
                                            O(false);
                                            C(true);
                                        }}
                                    >
                                        <LogOut size={18} />
                                        Sign out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link className="mc-login" to="/login">
                                Sign in
                            </Link>

                            <Link className="btn" to="/register">
                                Join now
                            </Link>
                        </>
                    )}

                    <button
                        className="mc-icon mc-mobile"
                        aria-label="Toggle navigation"
                        aria-expanded={mobile}
                        onClick={() => M(!mobile)}
                    >
                        {mobile ? <X /> : <Menu />}
                    </button>

                </div>
            </header>

            <dialog
                className="mc-dialog"
                ref={dialog}
                onCancel={() => C(false)}
            >
                <div className="mc-dialog-icon">
                    <LogOut size={26} />
                </div>

                <h2>Sign out of your account?</h2>

                <p>
                    You can sign in again anytime to access your
                    healthcare workspace.
                </p>

                <div>
                    <button
                        disabled={busy}
                        className="mc-cancel"
                        onClick={() => C(false)}
                    >
                        Stay signed in
                    </button>

                    <button
                        disabled={busy}
                        className="mc-danger"
                        onClick={logout}
                    >
                        {busy ? 'Signing out…' : 'Sign out'}
                    </button>
                </div>
            </dialog>
        </>
    );
}
