
import React from 'react';
import { Link } from 'react-router-dom';

export default function Cards({ items = [] }) {
    return (
        <div className="grid">
            {items.map((d) => (
                <article key={d._id}>
                    <div className="portrait">
                        {d.profileImage ? (
                            <img
                                src={d.profileImage}
                                alt={d.doctorName || 'Doctor'}
                            />
                        ) : (
                            <span className="initials">
                                {(d.doctorName || 'Doctor')
                                    .split(' ')
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join('')}
                            </span>
                        )}
                    </div>

                    <small>{d.specialization}</small>

                    <h3>{d.doctorName}</h3>

                    <p>
                        {d.experience || 0} years experience · $
                        {d.consultationFee}
                    </p>

                    <p>
                        ★ {d.rating || 0} · {d.hospitalName}
                    </p>

                    <Link className="btn" to={`/doctors/${d._id}`}>
                        View profile
                    </Link>
                </article>
            ))}
        </div>
    );
}
