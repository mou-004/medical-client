
import React from 'react';
import { Link } from 'react-router-dom';
import {
    HeartPulse,
    ArrowRight,
    Mail,
    Phone,
    ShieldCheck
} from 'lucide-react';

export default function Footer() {
    return (
        <footer className="mc-footer">
            <div className="mc-footer-inner">

                <div className="mc-footer-cta">
                    <div>
                        <h2>Your health starts here.</h2>
                        <p>Find the right specialist for your next visit.</p>
                    </div>

                    <Link className="btn" to="/doctors">
                        Book appointment
                        <ArrowRight size={18} />
                    </Link>
                </div>

                <div className="mc-footer-grid">

                    <div>
                        <Link className="mc-footer-brand" to="/">
                            <HeartPulse />
                            MediCare Connect
                        </Link>

                        <p>
                            Connecting patients with healthcare
                            professionals through a simpler digital
                            experience.
                        </p>
                    </div>

                    <div>
                        <h3>Explore</h3>

                        <Link to="/">Home</Link>
                        <Link to="/doctors">Find doctors</Link>
                        <Link to="/about">About us</Link>
                    </div>

                    <div>
                        <h3>Patient services</h3>

                        <Link to="/dashboard">Dashboard</Link>
                        <Link to="/register">Create account</Link>
                        <Link to="/contact">Account support</Link>
                    </div>

                    <div>
                        <h3>Get in touch</h3>

                        <Link to="/contact">
                            <Mail size={16} />
                            Contact support
                        </Link>

                        {import.meta.env.VITE_SUPPORT_EMAIL && (
                            <a href={"mailto:" + import.meta.env.VITE_SUPPORT_EMAIL}>
                                {import.meta.env.VITE_SUPPORT_EMAIL}
                            </a>
                        )}

                        {[
                            ["Facebook", import.meta.env.VITE_FACEBOOK_URL],
                            ["LinkedIn", import.meta.env.VITE_LINKEDIN_URL]
                        ]
                            .filter(x => x[1])
                            .map(([name, url]) => (
                                <a
                                    key={name}
                                    href={url}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {name}
                                </a>
                            ))}

                        <div className="mc-footer-emergency">
                            <Phone size={18} />

                            <span>
                                Bangladesh emergency hotline: 999
                            </span>
                        </div>
                    </div>

                </div>

                <div className="mc-footer-bottom">
                    <span>
                        © {new Date().getFullYear()} MediCare Connect.
                        All rights reserved.
                    </span>

                    <span>
                        <ShieldCheck size={16} />
                        Patient-first healthcare
                    </span>
                </div>

            </div>
        </footer>
    );
}
