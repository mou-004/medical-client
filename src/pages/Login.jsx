import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    updateProfile
} from 'firebase/auth';
import {
    Eye,
    EyeOff,
    ShieldCheck,
    UserRound,
    Stethoscope,
    ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import { firebase, api, use } from '../shared.jsx';

export default function Login({ register = false }) {
    const { exchange } = use();
    const nav = useNavigate();

    const [show, S] = useState(false);
    const [busy, B] = useState(false);
    const [error, E] = useState('');
    const [accountRole, setAccountRole] = useState('patient');

    async function submit(e) {
        e.preventDefault();

        const fd = new FormData(e.currentTarget);
        const b = Object.fromEntries(fd);
        const availableDays = fd.getAll('availableDays');
        const availableSlots = fd.getAll('availableSlots').filter(Boolean);

        if (
            register &&
            b.role === 'doctor' &&
            (
                !availableDays.length ||
                !availableSlots.length ||
                !b.availableFrom ||
                !b.availableUntil ||
                b.availableFrom > b.availableUntil
            )
        ) {
            E('Choose days, time slots and a valid date range.');
            return;
        }

        E('');
        B(true);

        try {
            if (register) {
                if (!/^(?=.*\d)(?=.*[^\w\s]).{6,}$/.test(b.password)) {
                    throw Error(
                        'Use at least 6 characters, a number and a special character.'
                    );
                }

                sessionStorage.setItem('registerRole', b.role);

                const { user } = await createUserWithEmailAndPassword(
                    firebase,
                    b.email,
                    b.password
                );

                await updateProfile(user, {
                    displayName: b.name,
                    photoURL: b.photo || null
                });

                await exchange(user, {
                    role: b.role,
                    name: b.name,
                    photo: b.photo
                });

                const profile = await api('/me', 'PATCH', {
                    name: b.name,
                    photo: b.photo
                });

                if (b.role === 'doctor' && profile.role === 'doctor') {
                    await api('/doctor', 'PATCH', {
                        doctorName: b.name,
                        specialization: b.specialization,
                        qualifications: b.qualifications,
                        experience: Number(b.experience),
                        consultationFee: Number(b.consultationFee),
                        hospitalName: b.hospitalName,
                        profileImage: b.photo || '',
                        availableDays,
                        availableSlots: [...new Set(availableSlots)],
                        availableFrom: b.availableFrom,
                        availableUntil: b.availableUntil
                    });
                }
            } else {
                const { user } = await signInWithEmailAndPassword(
                    firebase,
                    b.email,
                    b.password
                );

                await exchange(user);
            }

            toast.success(register ? 'Account created' : 'Welcome back');
            nav('/dashboard');
        } catch (e) {
            E(e.message);
            toast.error(e.message);
        } finally {
            sessionStorage.removeItem('registerRole');
            B(false);
        }
    }

    async function google() {
        B(true);
        E('');

        try {
            const { user } = await signInWithPopup(
                firebase,
                new GoogleAuthProvider()
            );

            await exchange(user);
            nav('/dashboard');
        } catch (e) {
            E(e.message);
        } finally {
            B(false);
        }
    }

    return (
        <main className="rf-auth">
            <aside className="rf-auth-photo">
                <img
                    src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1000&q=85"
                    alt="Healthcare professional"
                />

                <div className="rf-photo-copy">
                    <span>MEDICARE CONNECT</span>

                    <h2>
                        {register
                            ? 'Your journey to better care starts here.'
                            : 'Care that fits your life.'}
                    </h2>

                    <p>
                        Connect with healthcare professionals and manage
                        appointments in one place.
                    </p>
                </div>
            </aside>

            <div className="rf-auth-content">
                <form key={String(register)} onSubmit={submit}>
                    <span className="rf-eyebrow">
                        {register ? 'GET STARTED' : 'WELCOME BACK'}
                    </span>

                    <h1>
                        {register
                            ? 'Create your account'
                            : 'Sign in to MediCare'}
                    </h1>

                    <p className="rf-muted">
                        {register
                            ? 'Choose your role to get started.'
                            : 'Enter your details to access your dashboard.'}
                    </p>

                    {register && (
                        <>
                            <fieldset className="rf-roles">
                                <legend>Account type</legend>

                                <label>
                                    <input
                                        type="radio"
                                        name="role"
                                        value="patient"
                                        checked={accountRole === 'patient'}
                                        onChange={() => setAccountRole('patient')}
                                    />
                                    <UserRound size={19} />
                                    Patient
                                </label>

                                <label>
                                    <input
                                        type="radio"
                                        name="role"
                                        value="doctor"
                                        checked={accountRole === 'doctor'}
                                        onChange={() => setAccountRole('doctor')}
                                    />
                                    <Stethoscope size={19} />
                                    Doctor
                                </label>
                            </fieldset>

                            <label>
                                Full name
                                <input
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder="Your full name"
                                />
                            </label>

                            {accountRole === 'doctor' && (
                                <>
                                    <label>
                                        Department / Specialization
                                        <select
                                            name="specialization"
                                            required
                                            defaultValue=""
                                        >
                                            <option value="" disabled>
                                                Select department
                                            </option>

                                            {[
                                                'Cardiology',
                                                'Neurology',
                                                'Orthopedics',
                                                'Pediatrics',
                                                'Dermatology',
                                                'General Medicine',
                                                'Gynecology',
                                                'Ophthalmology',
                                                'Psychiatry',
                                                'ENT',
                                                'Urology',
                                                'Gastroenterology',
                                                'Oncology',
                                                'Endocrinology',
                                                'Other'
                                            ].map(dept => (
                                                <option key={dept} value={dept}>
                                                    {dept}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label>
                                        Qualifications
                                        <input
                                            name="qualifications"
                                            required
                                            placeholder="MBBS, MD"
                                        />
                                    </label>

                                    <label>
                                        Years of experience
                                        <input
                                            name="experience"
                                            type="number"
                                            min="0"
                                            max="80"
                                            step="1"
                                            required
                                            placeholder="10"
                                        />
                                    </label>

                                    <label>
                                        Consultation fee (USD)
                                        <input
                                            name="consultationFee"
                                            type="number"
                                            min="1"
                                            step="0.01"
                                            required
                                            placeholder="50"
                                        />
                                    </label>

                                    <label>
                                        Hospital name
                                        <input
                                            name="hospitalName"
                                            required
                                            placeholder="Hospital or clinic name"
                                        />
                                    </label>

                                    <h2>Availability schedule</h2>

                                    <fieldset>
                                        <legend>Available days</legend>

                                        {[
                                            'Monday',
                                            'Tuesday',
                                            'Wednesday',
                                            'Thursday',
                                            'Friday',
                                            'Saturday',
                                            'Sunday'
                                        ].map(day => (
                                            <label
                                                key={day}
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 8
                                                }}
                                            >
                                                <input
                                                    style={{
                                                        width: 'auto',
                                                        minHeight: 0
                                                    }}
                                                    type="checkbox"
                                                    name="availableDays"
                                                    value={day}
                                                />
                                                {day}
                                            </label>
                                        ))}
                                    </fieldset>

                                    <label>
                                        Available from
                                        <input
                                            type="date"
                                            name="availableFrom"
                                            min={new Date()
                                                .toISOString()
                                                .slice(0, 10)}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Available until
                                        <input
                                            type="date"
                                            name="availableUntil"
                                            min={new Date()
                                                .toISOString()
                                                .slice(0, 10)}
                                            required
                                        />
                                    </label>

                                    <label>
                                        Time slot 1
                                        <input
                                            type="time"
                                            name="availableSlots"
                                            required
                                        />
                                    </label>

                                    <label>
                                        Time slot 2 (optional)
                                        <input
                                            type="time"
                                            name="availableSlots"
                                        />
                                    </label>

                                    <label>
                                        Time slot 3 (optional)
                                        <input
                                            type="time"
                                            name="availableSlots"
                                        />
                                    </label>

                                    <small>
                                        More slots can be added from your dashboard.
                                    </small>

                                    <small>
                                        Administrator verification is required
                                        before your profile becomes public.
                                    </small>
                                </>
                            )}

                            <label>
                                Profile photo URL (optional)
                                <input
                                    name="photo"
                                    type="url"
                                    placeholder="https://..."
                                />
                            </label>
                        </>
                    )}

                    <label>
                        Email address
                        <input
                            required
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                        />
                    </label>

                    <label>
                        Password

                        <div className="rf-password">
                            <input
                                required
                                name="password"
                                type={show ? 'text' : 'password'}
                                autoComplete={
                                    register
                                        ? 'new-password'
                                        : 'current-password'
                                }
                                placeholder="Enter password"
                            />

                            <button
                                type="button"
                                aria-label={
                                    show ? 'Hide password' : 'Show password'
                                }
                                onClick={() => S(!show)}
                            >
                                {show
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />}
                            </button>
                        </div>
                    </label>

                    {register && (
                        <small className="rf-muted">
                            6+ characters, one number and one special character.
                        </small>
                    )}

                    {error && (
                        <p role="alert" className="rf-error">
                            {error}
                        </p>
                    )}

                    <button disabled={busy} className="rf-submit">
                        {busy
                            ? 'Please wait...'
                            : register
                                ? 'Create account'
                                : 'Sign in'}
                        <ArrowRight size={17} />
                    </button>

                    {!register && (
                        <>
                            <div className="rf-or">
                                or continue with
                            </div>

                            <button
                                type="button"
                                disabled={busy}
                                className="rf-google"
                                onClick={google}
                            >
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 48 48"
                                    aria-hidden="true"
                                >
                                    <path
                                        fill="#4285F4"
                                        d="M43.6 24.5c0-1.4-.1-2.7-.4-4H24v7.6h11a9.4 9.4 0 0 1-4.1 6.2v5h6.6c3.9-3.6 6.1-8.8 6.1-14.8z"
                                    />
                                    <path
                                        fill="#34A853"
                                        d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2A20 20 0 0 0 24 44z"
                                    />
                                    <path
                                        fill="#FBBC05"
                                        d="M12.6 27.7a12 12 0 0 1 0-7.4v-5.2H5.8a20 20 0 0 0 0 17.8z"
                                    />
                                    <path
                                        fill="#EA4335"
                                        d="M24 11.9c3 0 5.7 1 7.8 3l5.8-5.8A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.8 15.1l6.8 5.2c1.6-4.8 6.1-8.4 11.4-8.4z"
                                    />
                                </svg>

                                Continue with Google
                            </button>
                        </>
                    )}

                    <p className="rf-switch">
                        {register
                            ? 'Already have an account?'
                            : 'New to MediCare?'}

                        {' '}

                        <Link to={register ? '/login' : '/register'}>
                            {register ? 'Sign in' : 'Create account'}
                        </Link>
                    </p>

                    <small className="rf-secure">
                        <ShieldCheck size={15} />
                        Secure account access
                    </small>
                </form>
            </div>
        </main>
    );
}
