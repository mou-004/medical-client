import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  CalendarDays,
  Stethoscope,
  MapPin,
  ArrowLeft,
  Clock
} from 'lucide-react';
import { api, use, useData, err } from '../shared.jsx';
import Loading from './Loading.jsx';

export default function Doctor() {
  const { id } = useParams(),
    [d, reload, loading, error] = useData('/doctors/' + id, null),
    { user, U } = use(),
    nav = useNavigate();

  const [busy, B] = useState(false);

  async function book(e) {
    e.preventDefault();

    if (!user) return nav('/login');

    const date = new FormData(e.currentTarget).get('appointmentDate');

    const weekday = new Date(date + 'T00:00:00Z').toLocaleDateString(
      'en-US',
      {
        weekday: 'long',
        timeZone: 'UTC'
      }
    );

    if (
      !d.availableDays?.some(
        x =>
          x.toLowerCase().slice(0, 3) ===
          weekday.toLowerCase().slice(0, 3)
      )
    ) {
      err(new Error('Doctor is unavailable on this day.'));
      return;
    }

    B(true);

    try {
      const a = await api('/appointments', 'POST', {
        ...Object.fromEntries(new FormData(e.currentTarget)),
        doctorId: id
      });

      const p = await api('/checkout/' + a._id, 'POST');
      location.href = p.url;
    } catch (e) {
      err(e);
    } finally {
      B(false);
    }
  }

  return (
    <main className="mc-detail">
      <Link to="/doctors" className="account-back">
        <ArrowLeft size={16} /> All specialists
      </Link>

      {loading ? (
        <Loading />
      ) : error ? (
        <div className="mc-panel">
          <h2>Unable to load specialist</h2>
          <button onClick={reload}>Try again</button>
        </div>
      ) : !d ? (
        <h1>Doctor not found</h1>
      ) : (
        <div className="mc-detail-grid">
          <div>
            <section className="mc-panel mc-doctor-identity">
              <div className="mc-doctor-photo">
                {d.profileImage ? (
                  <img src={d.profileImage} alt={d.doctorName} />
                ) : (
                  <Stethoscope size={48} />
                )}
              </div>

              <div>
                <span className="mc-verified">
                  <ShieldCheck size={16} /> Verified specialist
                </span>

                <h1>{d.doctorName}</h1>

                {user?.role === 'patient' && (
                  <button
                    type="button"
                    onClick={() =>
                      api('/favorites/' + id, 'PATCH', {
                        saved: !user.favorites?.includes(id)
                      })
                        .then(U)
                        .catch(err)
                    }
                  >
                    {user.favorites?.includes(id)
                      ? 'Remove favorite'
                      : 'Save favorite'}
                  </button>
                )}

                <p>{d.specialization}</p>
                <p>
                  <MapPin size={16} /> {d.hospitalName}
                </p>
              </div>
            </section>

            <section className="mc-panel">
              <h2>Professional background</h2>

              <div className="mc-facts">
                <div>
                  <small>Qualifications</small>
                  <strong>{d.qualifications || 'Not specified'}</strong>
                </div>

                <div>
                  <small>Experience</small>
                  <strong>{d.experience} years</strong>
                </div>

                <div>
                  <small>Rating</small>
                  <strong>{d.rating || 'Not rated'}</strong>
                </div>
              </div>
            </section>

            <section className="mc-panel">
              <h2>
                <CalendarDays size={21} /> Availability
              </h2>

              <div className="mc-days">
                {d.availableDays?.map(x => (
                  <span key={x}>{x}</span>
                ))}
              </div>

              {(d.availableFrom || d.availableUntil) && (
                <p>
                  Available {d.availableFrom || 'now'} to{' '}
                  {d.availableUntil || 'ongoing'}
                </p>
              )}

              <p>
                Choose a date and available time to request a consultation.
              </p>
            </section>
          </div>

          <form className="mc-panel mc-book" onSubmit={book}>
            <small>CONSULTATION</small>
            <h2>Book an appointment</h2>

            <div className="mc-price">${d.consultationFee}</div>
            <p>Consultation fee</p>

            <label>
              Appointment date
              <input
                required
                type="date"
                name="appointmentDate"
                min={[
                  new Date().toISOString().slice(0, 10),
                  d.availableFrom || ''
                ]
                  .sort()
                  .pop()}
                max={d.availableUntil || undefined}
              />
            </label>

            <label>
              Available time
              <select required name="appointmentTime" defaultValue="">
                <option value="" disabled>
                  Select a time
                </option>

                {d.availableSlots?.map(x => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              Reason for visit
              <textarea
                name="symptoms"
                placeholder="Briefly describe your symptoms"
                rows={4}
              />
            </label>

            <button disabled={busy || !d.availableSlots?.length}>
              {busy ? 'Preparing checkout…' : 'Continue to payment'}
            </button>

            <small>
              <ShieldCheck size={15} /> Secure Stripe checkout
            </small>
          </form>
        </div>
      )}
    </main>
  );
}
