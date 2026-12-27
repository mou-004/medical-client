import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  ArrowUpRight,
  HeartPulse,
  Brain,
  Bone,
  Baby,
  ShieldCheck,
  CalendarDays,
  Stethoscope,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useData } from '../shared.jsx';
import Cards from './Cards.jsx';

const specialties = [
  [HeartPulse, 'Cardiology'],
  [Brain, 'Neurology'],
  [Bone, 'Orthopedics'],
  [Baby, 'Pediatrics'],
  [Sparkles, 'Dermatology']
];

export default function Home() {
  const [q, Q] = useState('');
  const navigate = useNavigate();

  const [doctors] = useData('/doctors', { items: [] });
  const [stats, retryStats, statsLoading, statsError] = useData('/stats', null);
  const [reviews] = useData('/reviews', []);

  return (
    <main className="blue-home">
      <motion.section
        className="blue-hero"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="blue-copy">
          <span className="blue-label">
            <HeartPulse size={16} /> THE ART OF BETTER HEALTH
          </span>

          <h1>
            A more personal
            <br /> approach to <em>care.</em>
          </h1>

          <p>
            Connect with trusted medical specialists, book your next visit and
            manage your health with confidence.
          </p>

          <div className="blue-actions">
            <Link className="btn" to="/doctors">
              Book a consultation <ArrowUpRight size={18} />
            </Link>

            <Link to="/about">
              Discover our approach <ArrowRight size={16} />
            </Link>
          </div>

          <div className="blue-trust">
            <ShieldCheck size={19} /> Verified specialists
            <CalendarDays size={19} /> Easy scheduling
          </div>
        </div>

        <div className="blue-image">
          <span className="lux-image-caption">01 / CARE WITH COMPASSION</span>
          <img
            src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1100&q=85"
            alt="Medical professional"
          />
        </div>
      </motion.section>

      <form
        className="blue-search"
        onSubmit={e => {
          e.preventDefault();
          navigate('/doctors?q=' + encodeURIComponent(q));
        }}
      >
        <Search size={24} />

        <label>
          Find a doctor
          <input
            placeholder="Search doctor name or specialty"
            value={q}
            onChange={e => Q(e.target.value)}
          />
        </label>

        <button>
          Search doctors <ArrowRight size={18} />
        </button>
      </form>

      <section className="mc-stat-section" aria-label="Platform statistics">
        <div className="mc-stat-heading">
          <div>
            <span className="blue-label">OUR PLATFORM IN NUMBERS</span>
            <h2>Care in numbers.</h2>
          </div>

          <span className="mc-stat-status" role="status">
            {statsLoading
              ? 'Updating statistics'
              : statsError
                ? 'Connection unavailable'
                : 'Live platform statistics'}
          </span>
        </div>

        <div className="blue-metrics">
          {[
            [Stethoscope, 'doctors', 'Verified doctors'],
            [HeartPulse, 'patients', 'Registered patients'],
            [CalendarDays, 'appointments', 'Appointments'],
            [ShieldCheck, 'reviews', 'Patient reviews']
          ].map(([Icon, k, label]) => (
            <div key={k}>
              <span className="mc-stat-icon">
                <Icon size={23} />
              </span>

              <strong>
                {statsLoading
                  ? 'Loading'
                  : statsError
                    ? 'Unavailable'
                    : typeof stats?.[k] === 'number'
                      ? stats[k].toLocaleString()
                      : 'Unavailable'}
              </strong>

              <span>{label}</span>
            </div>
          ))}
        </div>

        {statsError && (
          <div className="mc-stat-error" role="alert">
            Unable to retrieve live counts. Check that the API server is
            running and allows this client origin.
            <button type="button" onClick={retryStats}>
              Try again
            </button>
          </div>
        )}
      </section>

      <section className="blue-section">
        <span className="blue-label">SPECIALIZED CARE</span>
        <h2>Find care for every need.</h2>

        <div className="blue-specialties">
          {specialties.map(([Icon, name]) => (
            <Link
              key={name}
              to={'/doctors?q=' + encodeURIComponent(name)}
            >
              <Icon size={30} />
              <h3>{name}</h3>
              <span>
                Find specialists <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <motion.section
        className="blue-section"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <span className="blue-label">OUR MEDICAL TEAM</span>
        <h2>People behind your care.</h2>

        <Cards items={(doctors.items || []).slice(0, 6)} />

        {!doctors.items?.length && (
          <p>Verified doctors will appear here when available.</p>
        )}
      </motion.section>

      <section className="blue-section">
        <h2>Healthcare, made easier.</h2>

        <div className="grid">
          {[
            [Search, 'Find a specialist'],
            [CalendarDays, 'Schedule a visit'],
            [ShieldCheck, 'Manage your care']
          ].map(([Icon, t]) => (
            <article key={t}>
              <Icon />
              <h3>{t}</h3>
            </article>
          ))}
        </div>
      </section>

      <section className="blue-section premium-benefits">
        <img
          src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=85"
          alt="Healthcare consultation"
        />

        <div>
          <span className="blue-label">WHY MEDICARE CONNECT</span>
          <h2>Better healthcare. Built around you.</h2>

          {[
            [ShieldCheck, 'Verified specialists'],
            [CalendarDays, 'Convenient appointment scheduling'],
            [Stethoscope, 'Access to consultation records']
          ].map(([Icon, label]) => (
            <p key={label}>
              <Icon size={22} />
              {label}
            </p>
          ))}

          <Link className="btn" to="/doctors">
            Explore doctors
          </Link>
        </div>
      </section>

      <section className="blue-section">
        <h2>Patient experiences</h2>

        {!reviews?.length && (
          <p>Patient reviews will appear here when available.</p>
        )}

        <div className="grid">
          {(Array.isArray(reviews) ? reviews : [])
            .slice(0, 3)
            .map(r => (
              <article key={r._id}>
                <strong>★ {r.rating}/5</strong>
                <p>{r.reviewText}</p>
              </article>
            ))}
        </div>
      </section>
    </main>
  );
}
