import React from 'react';
import { Link } from 'react-router-dom';
import {
    HeartPulse,
    Target,
    ShieldCheck,
    CalendarDays,
    ArrowRight,
    CheckCircle,
    Headphones,
    Stethoscope
} from 'lucide-react';

const values = [
    [
        HeartPulse,
        'Our mission',
        'Make it easier for patients to connect with healthcare professionals.'
    ],
    [
        Target,
        'Our vision',
        'A connected healthcare experience that reduces administrative barriers.'
    ],
    [
        ShieldCheck,
        'Our values',
        'Patient-first care, transparency and responsible handling of information.'
    ]
];

export default function Info({ contact }) {
    return (
        <main className="rf-info">
            <section className="rf-about-hero">
                <div>
                    <span className="rf-eyebrow">
                        {contact ? 'HERE TO HELP' : 'ABOUT MEDICARE CONNECT'}
                    </span>

                    <h1>
                        {contact
                            ? 'How can we help you?'
                            : 'Healthcare, built around you.'}
                    </h1>

                    <p>
                        {contact
                            ? 'Find the right support for your appointments and account.'
                            : 'We connect patients and healthcare professionals through a simpler digital appointment experience.'}
                    </p>

                    <Link className="btn" to={contact ? '/dashboard' : '/doctors'}>
                        {contact ? 'Open dashboard' : 'Explore doctors'}
                        <ArrowRight size={16} />
                    </Link>
                </div>

                <img
                    src="https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1100&q=85"
                    alt="Medical professionals working together"
                />
            </section>

            <section className="rf-values">
                {(contact
                    ? [
                        [
                            CalendarDays,
                            'Appointments',
                            'View or manage bookings in your dashboard.'
                        ],
                        [
                            Headphones,
                            'Account support',
                            'For account access, use the sign-in page.'
                        ],
                        [
                            Stethoscope,
                            'Medical assistance',
                            'Contact your healthcare provider directly. For emergencies, call local emergency services.'
                        ]
                    ]
                    : values
                ).map(([Icon, title, desc]) => (
                    <article key={title}>
                        <span className="rf-icon">
                            <Icon size={24} />
                        </span>

                        <h3>{title}</h3>
                        <p>{desc}</p>
                    </article>
                ))}
            </section>

            {!contact && (
                <section className="rf-about-hero rf-about-second">
                    <img
                        src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=85"
                        alt="Healthcare consultation"
                    />

                    <div>
                        <span className="rf-eyebrow">
                            WHY MEDICARE CONNECT
                        </span>

                        <h2>
                            A simpler path to your next appointment.
                        </h2>

                        {[
                            'Browse healthcare professionals',
                            'Book and manage appointments online',
                            'Access your consultation history',
                            'Manage your healthcare profile'
                        ].map(x => (
                            <p className="rf-check" key={x}>
                                <CheckCircle size={19} />
                                {x}
                            </p>
                        ))}

                        <Link className="btn" to="/register">
                            Get started
                        </Link>
                    </div>
                </section>
            )}
        </main>
    );
}

