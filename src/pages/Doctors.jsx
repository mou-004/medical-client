import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  List,
  SlidersHorizontal
} from 'lucide-react';
import { useData } from '../shared.jsx';
import Cards from './Cards.jsx';
import Loading from './Loading.jsx';

const specialties = [
  'All specialties',
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology'
];

export default function Doctors() {
  const [
    q,
    Q
  ] = useState(new URLSearchParams(useLocation().search).get('q') || ''),
    [sort, T] = useState(''),
    [page, P] = useState(1),
    [specialty, S] = useState('All specialties'),
    [table, V] = useState(false);

  const [d, retry, loading, error] = useData(
    '/doctors?search=' +
      encodeURIComponent(specialty === 'All specialties' ? q : specialty) +
      '&sort=' +
      sort +
      '&page=' +
      page,
    { items: [], total: 0 }
  );

  const items = (d.items || []).filter(
    x =>
      specialty === 'All specialties' ||
      !q ||
      (x.doctorName + ' ' + x.specialization)
        .toLowerCase()
        .includes(q.toLowerCase())
  );

  return (
    <main className="directory">
      <div className="directory-intro">
        <small className="eyebrow">FIND CARE</small>
        <h1>Find your specialist</h1>
        <p>
          Explore verified healthcare professionals and choose the right care
          for you.
        </p>
      </div>

      <div className="directory-layout">
        <aside className="directory-filters">
          <h3>
            <SlidersHorizontal size={18} /> Specializations
          </h3>

          {specialties.map(s => (
            <button
              type="button"
              className={specialty === s ? 'selected' : ''}
              key={s}
              onClick={() => {
                S(s);
                Q('');
                P(1);
              }}
            >
              {s}
            </button>
          ))}
        </aside>

        <section className="directory-results">
          <div className="directory-toolbar">
            <label>
              <Search size={18} />

              <input
                aria-label="Search doctors"
                placeholder="Search name or specialization"
                value={q}
                onChange={e => {
                  Q(e.target.value);
                  S('All specialties');
                  P(1);
                }}
              />
            </label>

            <select
              aria-label="Sort doctors"
              value={sort}
              onChange={e => {
                T(e.target.value);
                P(1);
              }}
            >
              <option value="">Recommended</option>
              <option value="fee">Consultation fee</option>
              <option value="experience">Experience</option>
              <option value="rating">Highest rating</option>
            </select>
          </div>

          <div className="directory-count">
            <span>{d.total || 0} doctors found</span>

            <div>
              <button
                aria-label="Card view"
                className={!table ? 'selected' : ''}
                onClick={() => V(false)}
              >
                <LayoutGrid size={18} />
              </button>

              <button
                aria-label="Table view"
                className={table ? 'selected' : ''}
                onClick={() => V(true)}
              >
                <List size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <Loading />
          ) : error ? (
            <article>
              Unable to load doctors. <button onClick={retry}>Try again</button>
            </article>
          ) : items.length ? (
            table ? (
              <div className="directory-table">
                <table>
                  <thead>
                    <tr>
                      <th>Doctor</th>
                      <th>Specialty</th>
                      <th>Fee</th>
                      <th>Rating</th>
                      <th>Profile</th>
                    </tr>
                  </thead>

                  <tbody>
                    {items.map(x => (
                      <tr key={x._id}>
                        <td>{x.doctorName}</td>
                        <td>{x.specialization}</td>
                        <td>${x.consultationFee}</td>
                        <td>{x.rating || 0}</td>
                        <td>
                          <Link to={'/doctors/' + x._id}>View</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Cards items={items} />
            )
          ) : (
            <article>No doctors found. Try another search.</article>
          )}

          <div className="directory-pagination">
            <button disabled={page === 1} onClick={() => P(page - 1)}>
              Previous
            </button>

            <span>
              Page {page} of {Math.max(1, Math.ceil((d.total || 0) / 9))}
            </span>

            <button
              disabled={page * 9 >= d.total}
              onClick={() => P(page + 1)}
            >
              Next
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
