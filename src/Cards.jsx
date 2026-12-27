import { Link } from "react-router-dom";

export default function Cards({ items = [] }) {
    return (
        <div className="doctor-grid">
            {items.map((d) => (
                <article
                    className="doctor-card"
                    key={d._id}
                >
                    <div className="doctor-portrait">
                        {d.profileImage ? (
                            <img
                                src={d.profileImage}
                                alt={d.doctorName}
                                loading="lazy"
                            />
                        ) : (
                            <span className="initials">
                                {(d.doctorName || "Doctor")
                                    .split(" ")
                                    .map((n) => n[0])
                                    .slice(0, 2)
                                    .join("")}
                            </span>
                        )}

                        <span className="doctor-verified">
                            ✓ Verified specialist
                        </span>
                    </div>

                    <div className="doctor-card-content">

                        <span className="doctor-specialty">
                            {d.specialization}
                        </span>

                        <h3>{d.doctorName}</h3>

                        <p className="doctor-experience">
                            {d.experience || 0} years experience
                        </p>

                        <p className="doctor-hospital">
                            {d.hospitalName}
                        </p>

                        <div className="doctor-rating">
                            <span>★</span>
                            {d.rating
                                ? Number(d.rating).toFixed(1)
                                : "Not rated yet"}
                        </div>

                        <div className="doctor-card-footer">
                            <div>
                                <small>Consultation fee</small>
                                <strong>
                                    ${d.consultationFee}
                                </strong>
                            </div>

                            <Link
                                className="doctor-profile-btn"
                                to={"/doctors/" + d._id}
                            >
                                View profile →
                            </Link>
                        </div>

                    </div>
                </article>
            ))}
        </div>
    );
}