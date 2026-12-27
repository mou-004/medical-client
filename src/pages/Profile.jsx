import React, { useEffect, useState } from 'react';
import './doctor-profile.css';
import { Link } from 'react-router-dom';
import {
    UserRound,
    ShieldCheck,
    Camera,
    ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, use, err } from '../shared.jsx';

export default function Profile() {
    const { user, U } = use();

    return (
        <main className="account-page">
            <Link className="account-back" to="/dashboard">
                <ArrowLeft size={16} />
                Back to dashboard
            </Link>

            <h1>Account settings</h1>
            <p>Manage your personal information and profile.</p>

            <div className="account-layout">
                <aside className="account-summary">
                    <div className="account-avatar">
                        {user.photo ? (
                            <img src={user.photo} alt="Profile" />
                        ) : (
                            <UserRound size={40} />
                        )}
                    </div>

                    <h2>{user.name || 'Your account'}</h2>
                    <p>{user.email}</p>

                    <span className="account-role">
                        <ShieldCheck size={16} />
                        {user.role}
                    </span>

                    <hr />

                    <Link to="/dashboard">
                        Open my dashboard →
                    </Link>
                </aside>

                <form
                    className="account-form"
                    key={user._id}
                    onSubmit={async e => {
                        e.preventDefault();

                        try {
                            U(
                                await api(
                                    '/me',
                                    'PATCH',
                                    Object.fromEntries(new FormData(e.target))
                                )
                            );

                            toast.success('Profile saved');
                        } catch (e) {
                            err(e);
                        }
                    }}
                >
                    <div>
                        <h2>Personal information</h2>
                        <p>Keep your contact details up to date.</p>
                    </div>

                    <div className="account-fields">
                        <label>
                            Full name
                            <input
                                name="name"
                                required
                                defaultValue={user.name || ''}
                            />
                        </label>

                        <label>
                            Email address
                            <input
                                value={user.email || ''}
                                readOnly
                            />
                        </label>

                        <label>
                            Phone number
                            <input
                                name="phone"
                                type="tel"
                                defaultValue={user.phone || ''}
                            />
                        </label>

                        <label>
                            Gender
                            <select
                                name="gender"
                                defaultValue={user.gender || ''}
                            >
                                <option value="">Select gender</option>

                                {[
                                    ...new Set(
                                        [
                                            'Female',
                                            'Male',
                                            'Other',
                                            'Prefer not to say',
                                            user.gender
                                        ].filter(Boolean)
                                    )
                                ].map(v => (
                                    <option key={v}>{v}</option>
                                ))}
                            </select>
                        </label>

                        <label className="account-wide">
                            <span>
                                <Camera size={16} />
                                Profile photo URL
                            </span>

                            <input
                                name="photo"
                                type="url"
                                defaultValue={user.photo || ''}
                                placeholder="https://..."
                            />
                        </label>
                    </div>

                    <div className="account-actions">
                        <Link to="/dashboard">Cancel</Link>
                        <button>Save changes</button>
                    </div>
                </form>

                {user.role === 'doctor' && <DoctorSettings />}
            </div>
        </main>
    );
}

const weekdays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
];

const fields = [
    ['doctorName', 'Professional name', 'text'],
    ['specialization', 'Department / specialization', 'text'],
    ['qualifications', 'Qualifications', 'text'],
    ['experience', 'Years of experience', 'number'],
    ['consultationFee', 'Consultation fee (USD)', 'number'],
    ['hospitalName', 'Hospital name', 'text'],
    ['profileImage', 'Professional photo URL', 'url']
];

function DoctorSettings() {
    const [d, set] = useState(null);
    const [loading, L] = useState(true);
    const [error, E] = useState('');
    const [busy, B] = useState(false);
    const [time, T] = useState('');

    async function load() {
        L(true);
        E('');

        try {
            const result = await api('/dashboard');

            if (!result.doctor) {
                throw Error(
                    'Doctor profile not found. Contact the administrator.'
                );
            }

            set(result.doctor);
        } catch (e) {
            E(e.message);
        } finally {
            L(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    const change = (k, v) => set(old => ({
        ...old,
        [k]: v
    }));

    const slots = d?.availableSlots || [];
    const days = d?.availableDays || [];

    function add() {
        if (!time) return;

        const [h, m] = time.split(':');

        const slot = `${String(Number(h) % 12 || 12).padStart(2, '0')}:${m} ${Number(h) >= 12 ? 'PM' : 'AM'}`;

        if (!slots.includes(slot) && !slots.includes(time)) {
            change('availableSlots', [...slots, slot]);
        }

        T('');
    }

    async function save(e) {
        e.preventDefault();

        if (!days.length || !slots.length) {
            return toast.error(
                'Select at least one day and time slot'
            );
        }

        if (
            d.availableFrom &&
            d.availableUntil &&
            d.availableFrom > d.availableUntil
        ) {
            return toast.error(
                'End date must be after start date'
            );
        }

        B(true);

        try {
            const body = Object.fromEntries(
                fields.map(([k]) => [k, d[k] ?? ''])
            );

            const saved = await api('/doctor', 'PATCH', {
                ...body,
                experience: Number(d.experience),
                consultationFee: Number(d.consultationFee),
                availableFrom: d.availableFrom || '',
                availableUntil: d.availableUntil || '',
                availableDays: days,
                availableSlots: slots
            });

            if (!saved) {
                throw Error('Doctor profile was not saved');
            }

            set(saved);

            toast.success(
                'Professional profile and availability saved'
            );
        } catch (e) {
            err(e);
        } finally {
            B(false);
        }
    }

    return (
        <section className="account-form doctor-settings">
            <h2>Professional profile & availability</h2>
            <p>Manage your medical profile and consultation schedule.</p>

            {loading ? (
                <p>Loading doctor profile...</p>
            ) : error ? (
                <>
                    <p role="alert">{error}</p>
                    <button type="button" onClick={load}>
                        Retry
                    </button>
                </>
            ) : d && (
                <form onSubmit={save}>
                    <p>
                        Verification status:{' '}
                        <strong>
                            {d.verificationStatus || 'pending'}
                        </strong>
                    </p>

                    <div className="account-fields">
                        {fields.map(([k, label, type]) => (
                            <label key={k}>
                                {label}

                                <input
                                    type={type}
                                    value={d[k] ?? ''}
                                    required={k !== 'profileImage'}
                                    min={type === 'number' ? 0 : undefined}
                                    step={
                                        k === 'consultationFee'
                                            ? '0.01'
                                            : type === 'number'
                                                ? '1'
                                                : undefined
                                    }
                                    onChange={e => change(k, e.target.value)}
                                />
                            </label>
                        ))}
                    </div>

                    <h3>Available dates</h3>

                    <div className="account-fields">
                        <label>
                            Available from
                            <input
                                type="date"
                                value={d.availableFrom || ''}
                                onChange={e => change('availableFrom', e.target.value)}
                            />
                        </label>

                        <label>
                            Available until
                            <input
                                type="date"
                                min={d.availableFrom || undefined}
                                value={d.availableUntil || ''}
                                onChange={e => change('availableUntil', e.target.value)}
                            />
                        </label>
                    </div>

                    <small>
                        Leave dates blank for a recurring weekly schedule.
                    </small>

                    <h3>Available days</h3>

                    <div className="doctor-day-options">
                        {weekdays.map(day => (
                            <label key={day}>
                                <input
                                    type="checkbox"
                                    checked={days.includes(day)}
                                    onChange={e => change(
                                        'availableDays',
                                        e.target.checked
                                            ? [...days, day]
                                            : days.filter(x => x !== day)
                                    )}
                                />
                                {day}
                            </label>
                        ))}
                    </div>

                    <h3>Available time slots</h3>

                    <div className="doctor-slot-options">
                        {slots.map(slot => (
                            <button
                                type="button"
                                className="ghost"
                                key={slot}
                                onClick={() => change(
                                    'availableSlots',
                                    slots.filter(x => x !== slot)
                                )}
                                aria-label={'Remove ' + slot}
                            >
                                {slot} ×
                            </button>
                        ))}
                    </div>

                    <div className="doctor-time-add">
                        <label>
                            New time slot
                            <input
                                type="time"
                                value={time}
                                onChange={e => T(e.target.value)}
                            />
                        </label>

                        <button
                            type="button"
                            disabled={!time}
                            onClick={add}
                        >
                            Add slot
                        </button>
                    </div>

                    <p>
                        Existing appointments are not cancelled by schedule changes.
                    </p>

                    <div className="account-actions">
                        <button disabled={busy}>
                            {busy
                                ? 'Saving...'
                                : 'Save professional profile & schedule'}
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}
