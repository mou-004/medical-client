import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import toast from 'react-hot-toast';
import { api, use, useData, err } from '../shared.jsx';
import Loading from './Loading.jsx';

const money = n =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(n || 0);

const label = s => String(s || '').replaceAll('_', ' ');
const today = () => new Date().toISOString().slice(0, 10);

export default function Dashboard({ tab = 'Overview' }) {
  const { user, U } = use(),
    role = user.role,
    nav = useNavigate(),
    loc = useLocation();

  const [d, reload, loading, error] = useData('/dashboard', null),
    [card, setCard] = useState(false),
    [modal, M] = useState(null),
    [busy, B] = useState(false);

  const tabs =
    role === 'admin'
      ? ['Overview', 'Users', 'Doctors', 'Appointments', 'Payments', 'Analytics']
      : role === 'doctor'
        ? ['Overview', 'Appointments', 'Schedule', 'Prescriptions', 'Reviews']
        : ['Overview', 'Appointments', 'Payments', 'Reviews', 'Prescriptions', 'Favorites'];

  async function act(path, method, body) {
    B(true);

    try {
      await api(path, method, body);
      toast.success('Changes saved');
      await reload();
      return true;
    } catch (e) {
      err(e);
      return false;
    } finally {
      B(false);
    }
  }

  useEffect(() => {
    const id = new URLSearchParams(loc.search).get('session_id');

    if (id && role === 'patient')
      api('/payment/confirm', 'POST', { sessionId: id })
        .then(() => {
          nav('/dashboard/patient/appointments', { replace: true });
          reload();
          toast.success('Payment confirmed');
        })
        .catch(err);
  }, [loc.search]);

  const doctorName = id =>
    d?.directory?.find(x => x._id === id)?.doctorName ||
    d?.doctors?.find(x => x._id === id)?.doctorName ||
    d?.doctor?.doctorName ||
    'Specialist';

  const patientName = id =>
    d?.patientDirectory?.find(x => x._id === id)?.name ||
    d?.users?.find(x => x._id === id)?.name ||
    (role === 'patient' ? user.name : 'Patient');

  const ap = d?.appointments || [],
    completed = ap.filter(a => a.appointmentStatus === 'completed'),
    upcoming = ap.filter(
      a =>
        a.appointmentDate >= today() &&
        ['requested', 'accepted'].includes(a.appointmentStatus)
    );

  const metrics =
    role === 'patient'
      ? [
          ['Upcoming appointments', upcoming.length],
          ['Appointment history', ap.length],
          ['Total paid', money(d?.payments.reduce((n, p) => n + p.amount, 0))],
          ['Favorite doctors', d?.favorites?.length || 0]
        ]
      : role === 'doctor'
        ? [
            ['Total patients', new Set(ap.map(a => a.patientId)).size],
            [
              "Today's appointments",
              ap.filter(
                a =>
                  a.appointmentDate === today() &&
                  ['requested', 'accepted'].includes(a.appointmentStatus)
              ).length
            ],
            ['Reviews received', d?.reviews.length || 0]
          ]
        : [
            ['Total patients', d?.users.filter(u => u.role === 'patient').length || 0],
            ['Total doctors', d?.doctors.length || 0],
            ['Total appointments', ap.length]
          ];

  const fields = {
    Appointments: [
      ['Doctor', x => doctorName(x.doctorId)],
      ['Patient', x => patientName(x.patientId)],
      ['Date', x => x.appointmentDate],
      ['Time', x => x.appointmentTime],
      ['Status', x => label(x.appointmentStatus)],
      ['Payment', x => label(x.paymentStatus)]
    ],
    Payments: [
      ['Doctor', x => doctorName(x.doctorId)],
      ['Amount', x => money(x.amount)],
      ['Transaction', x => x.transactionId],
      ['Date', x => x.paymentDate?.slice(0, 10)]
    ],
    Reviews: [
      ['Doctor', x => doctorName(x.doctorId)],
      ['Rating', x => `${x.rating}/5`],
      ['Review', x => x.reviewText]
    ],
    Prescriptions: [
      ['Patient', x => patientName(x.patientId)],
      ['Diagnosis', x => x.diagnosis],
      ['Medications', x => x.medications],
      ['Notes', x => x.notes]
    ],
    Users: [
      ['Name', x => x.name],
      ['Email', x => x.email],
      ['Role', x => x.role],
      ['Status', x => x.status]
    ],
    Doctors: [
      ['Name', x => x.doctorName],
      ['Specialty', x => x.specialization],
      ['Rating', x => Number(x.rating || 0).toFixed(1)],
      ['Verification', x => x.verificationStatus]
    ],
    Favorites: [
      ['Doctor', x => x.doctorName],
      ['Specialty', x => x.specialization],
      ['Fee', x => money(x.consultationFee)]
    ]
  };

  const rows = d?.[tab.toLowerCase()] || [];

  const btn = (name, fn) => (
    <button type="button" disabled={busy} onClick={fn}>
      {name}
    </button>
  );

  const confirm = (title, path, method, body) =>
    M({ title, path, method, body, fields: [] });

  const review = x =>
    M({
      title: x ? 'Edit review' : 'Add review',
      path: x ? '/reviews/' + x._id : '/reviews',
      method: x ? 'PATCH' : 'POST',
      fields: [
        ...(!x
          ? [
              [
                'doctorId',
                'Doctor',
                'select',
                [...new Set(completed.map(a => a.doctorId))].map(id => [
                  id,
                  doctorName(id)
                ])
              ]
            ]
          : []),
        ['rating', 'Rating (1–5)', 'rating'],
        ['reviewText', 'Review', 'textarea']
      ],
      body: x
        ? { rating: x.rating, reviewText: x.reviewText }
        : { rating: 5 }
    });

  const prescription = x =>
    M({
      title: x ? 'Edit prescription' : 'Create prescription',
      path: '/prescriptions',
      method: 'POST',
      fields: [
        [
          'appointmentId',
          'Completed consultation',
          'select',
          completed.map(a => [
            a._id,
            patientName(a.patientId) + ' · ' + a.appointmentDate
          ])
        ],
        ['diagnosis', 'Diagnosis', 'textarea'],
        ['medications', 'Medications', 'textarea'],
        ['notes', 'Notes', 'textarea']
      ],
      body: x
        ? {
            appointmentId: x.appointmentId,
            diagnosis: x.diagnosis,
            medications: x.medications,
            notes: x.notes
          }
        : {
            appointmentId: new URLSearchParams(loc.search).get('appointment') || ''
          }
    });

  function actions(x) {
    return (
      <div className="work-actions">
        {tab === 'Appointments' && role === 'patient' && (
          <>
            {['pending_payment', 'requested', 'accepted'].includes(
              x.appointmentStatus
            ) &&
              btn('Cancel', () =>
                confirm(
                  'Cancel appointment?',
                  '/appointments/' + x._id,
                  'PATCH',
                  { appointmentStatus: 'cancelled' }
                )
              )}

            {['pending_payment', 'requested'].includes(x.appointmentStatus) &&
              btn('Reschedule', () =>
                M({
                  title: 'Reschedule appointment',
                  path: '/appointments/' + x._id,
                  method: 'PATCH',
                  body: {
                    appointmentDate: x.appointmentDate,
                    appointmentTime: x.appointmentTime
                  },
                  fields: [
                    ['appointmentDate', 'New date', 'date'],
                    [
                      'appointmentTime',
                      'Available time',
                      'select',
                      (
                        d.directory.find(v => v._id === x.doctorId)
                          ?.availableSlots || []
                      ).map(t => [t, t])
                    ]
                  ]
                })
              )}

            {x.paymentStatus === 'unpaid' &&
              x.appointmentStatus === 'pending_payment' &&
              btn('Pay', () =>
                api('/checkout/' + x._id, 'POST')
                  .then(p => (location.href = p.url))
                  .catch(err)
              )}
          </>
        )}

        {tab === 'Appointments' &&
          role === 'doctor' &&
          ({ requested: ['accepted', 'rejected'], accepted: ['completed'] }[
            x.appointmentStatus
          ] || []).map(v => (
            <React.Fragment key={v}>
              {btn(label(v), async () => {
                if (
                  await act('/appointments/' + x._id, 'PATCH', {
                    appointmentStatus: v
                  })
                )
                  if (v === 'completed')
                    nav('/dashboard/doctor/prescriptions?appointment=' + x._id);
              })}
            </React.Fragment>
          ))}

        {tab === 'Users' && x._id !== user._id && (
          <>
            {btn(
              x.status === 'active' ? 'Suspend' : 'Activate',
              () =>
                confirm(
                  'Change account status?',
                  '/admin/users/' + x._id,
                  'PATCH',
                  {
                    status: x.status === 'active' ? 'suspended' : 'active'
                  }
                )
            )}

            {btn('Delete', () =>
              confirm(
                'Permanently delete account?',
                '/admin/users/' + x._id,
                'DELETE'
              )
            )}
          </>
        )}

        {tab === 'Doctors' &&
          ['verified', 'rejected', 'pending']
            .filter(v => v !== x.verificationStatus)
            .map(v => (
              <React.Fragment key={v}>
                {btn(
                  v === 'pending' ? 'Revoke verification' : v,
                  () =>
                    act('/admin/doctors/' + x._id, 'PATCH', {
                      verificationStatus: v
                    })
                )}
              </React.Fragment>
            ))}

        {tab === 'Reviews' && role === 'patient' && (
          <>
            {btn('Edit', () => review(x))}
            {btn('Delete', () =>
              confirm('Delete review?', '/reviews/' + x._id, 'DELETE')
            )}
          </>
        )}

        {tab === 'Prescriptions' &&
          role === 'doctor' &&
          btn('Edit', () => prescription(x))}

        {tab === 'Favorites' && (
          <>
            <Link to={'/doctors/' + x._id}>View doctor</Link>
            {btn('Remove', async () => {
              try {
                U(await api('/favorites/' + x._id, 'PATCH', { saved: false }));
                reload();
              } catch (e) {
                err(e);
              }
            })}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="dashboard work-dashboard">
      <aside>
        <small>MEDICARE WORKSPACE</small>
        <h3>{role} workspace</h3>
        <p>{user.name}</p>

        {tabs.map(t => (
          <NavLink key={t} to={`/dashboard/${role}/${t.toLowerCase()}`}>
            {t}
          </NavLink>
        ))}

        <Link to="/profile">My profile</Link>
      </aside>

      <main>
        <small className="eyebrow">YOUR WORKSPACE</small>
        <h1>{tab}</h1>
        <p>Welcome, {user.name || user.email}</p>

        {loading ? (
          <Loading />
        ) : error || !d ? (
          <section>
            <p>Unable to load workspace.</p>
            {btn('Retry', reload)}
          </section>
        ) : tab === 'Overview' || tab === 'Analytics' ? (
          <>
            <div className="stats">
              {metrics.map(([k, v]) => (
                <div key={k}>
                  <strong>{v}</strong>
                  {k}
                </div>
              ))}
            </div>

            {role === 'admin' && (
              <section className="work-panel">
                <h2>Doctor performance by rating</h2>

                {d.doctors.length ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={d.doctors.map(x => ({
                        name: x.doctorName,
                        rating: x.rating || 0
                      }))}
                    >
                      <XAxis dataKey="name" />
                      <YAxis domain={[0, 5]} />
                      <Tooltip />
                      <Bar dataKey="rating" fill="#235344" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p>No doctors yet.</p>
                )}
              </section>
            )}

            {role === 'patient' && (
              <section className="work-panel">
                <h2>Upcoming appointments</h2>

                {upcoming.length ? (
                  upcoming.map(x => (
                    <p key={x._id}>
                      {doctorName(x.doctorId)} · {x.appointmentDate} ·{' '}
                      {x.appointmentTime}
                    </p>
                  ))
                ) : (
                  <p>No upcoming appointments.</p>
                )}

                <Link to="/doctors">Find a specialist</Link>
              </section>
            )}
          </>
        ) : tab === 'Schedule' ? (
          <Schedule d={d.doctor} act={act} busy={busy} />
        ) : (
          <section className="work-panel">
            <div className="work-toolbar">
              {btn(card ? 'Table view' : 'Card view', () => setCard(!card))}

              {tab === 'Reviews' &&
                role === 'patient' &&
                completed.length > 0 &&
                btn('Add review', () => review())}

              {tab === 'Prescriptions' &&
                role === 'doctor' &&
                completed.length > 0 &&
                btn('Create prescription', () => prescription())}
            </div>

            {!rows.length ? (
              <div className="work-empty">
                <h3>No {tab.toLowerCase()} yet</h3>
                <p>Records will appear here when available.</p>
              </div>
            ) : card ? (
              <div className="grid">
                {rows.map(x => (
                  <article key={x._id}>
                    {fields[tab].map(([k, f]) => (
                      <p key={k}>
                        <small>{k}: </small>
                        {f(x)}
                      </p>
                    ))}
                    {actions(x)}
                  </article>
                ))}
              </div>
            ) : (
              <div className="work-scroll">
                <table>
                  <thead>
                    <tr>
                      {fields[tab].map(([k]) => (
                        <th key={k}>{k}</th>
                      ))}
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rows.map(x => (
                      <tr key={x._id}>
                        {fields[tab].map(([k, f]) => (
                          <td key={k}>{f(x)}</td>
                        ))}
                        <td>{actions(x)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      {modal && (
        <div className="work-overlay">
          <form
            className="work-modal"
            role="dialog"
            aria-modal="true"
            onSubmit={async e => {
              e.preventDefault();

              const body = {
                ...modal.body,
                ...Object.fromEntries(new FormData(e.currentTarget))
              };

              if (await act(modal.path, modal.method, body)) M(null);
            }}
          >
            <h2>{modal.title}</h2>

            {modal.fields.map(([k, t, type, opts]) => (
              <label key={k}>
                {t}

                {type === 'select' ? (
                  <select name={k} defaultValue={modal.body[k] || ''} required>
                    <option value="">Choose...</option>
                    {opts.map(([v, n]) => (
                      <option key={v} value={v}>
                        {n}
                      </option>
                    ))}
                  </select>
                ) : type === 'textarea' ? (
                  <textarea
                    name={k}
                    defaultValue={modal.body[k] || ''}
                    required={k !== 'notes'}
                  />
                ) : (
                  <input
                    name={k}
                    type={type === 'rating' ? 'number' : type}
                    min={
                      type === 'rating'
                        ? 1
                        : type === 'date'
                          ? today()
                          : undefined
                    }
                    max={type === 'rating' ? 5 : undefined}
                    defaultValue={modal.body[k] || ''}
                    required
                  />
                )}
              </label>
            ))}

            <div className="work-actions">
              {btn('Cancel', () => M(null))}
              <button disabled={busy}>
                {busy ? 'Saving…' : 'Confirm'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Schedule({ d, act, busy }) {
  const [days, D] = useState(d?.availableDays || []),
    [slots, S] = useState(d?.availableSlots || []),
    [time, T] = useState('');

  return (
    <section className="work-panel">
      <form
        onSubmit={e => {
          e.preventDefault();

          act('/doctor', 'PATCH', {
            ...Object.fromEntries(new FormData(e.currentTarget)),
            availableDays: days,
            availableSlots: slots
          });
        }}
      >
        <h2>Professional profile</h2>

        {[
          'doctorName',
          'specialization',
          'qualifications',
          'experience',
          'consultationFee',
          'hospitalName',
          'profileImage'
        ].map(k => (
          <label key={k}>
            {k.replace(/([A-Z])/g, ' $1')}
            <input
              name={k}
              type={['experience', 'consultationFee'].includes(k) ? 'number' : 'text'}
              min="0"
              defaultValue={d?.[k] ?? ''}
            />
          </label>
        ))}

        <h2>Available dates</h2>

        <label>
          Available from
          <input
            type="date"
            name="availableFrom"
            defaultValue={d?.availableFrom || ''}
          />
        </label>

        <label>
          Available until
          <input
            type="date"
            name="availableUntil"
            defaultValue={d?.availableUntil || ''}
          />
        </label>

        <h2>Available days</h2>

        <div className="work-actions">
          {[
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday'
          ].map(day => (
            <label key={day}>
              <input
                type="checkbox"
                checked={days.includes(day)}
                onChange={e =>
                  D(
                    e.target.checked
                      ? [...days, day]
                      : days.filter(x => x !== day)
                  )
                }
              />
              {day}
            </label>
          ))}
        </div>

        <h2>Time slots</h2>

        {slots.map((s, i) => (
          <div className="work-actions" key={i}>
            <input
              aria-label="Edit time slot"
              value={s}
              onChange={e =>
                S(slots.map((v, j) => (i === j ? e.target.value : v)))
              }
            />

            <button
              type="button"
              onClick={() => S(slots.filter((v, j) => i !== j))}
            >
              Remove
            </button>
          </div>
        ))}

        <div className="work-actions">
          <input
            type="time"
            value={time}
            onChange={e => T(e.target.value)}
          />

          <button
            type="button"
            onClick={() => {
              if (time && !slots.includes(time)) S([...slots, time]);
              T('');
            }}
          >
            Add slot
          </button>
        </div>

        <button disabled={busy}>Save profile and schedule</button>
      </form>
    </section>
  );
}
