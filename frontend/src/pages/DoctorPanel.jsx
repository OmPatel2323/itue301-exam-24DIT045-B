export default function DoctorPanel() {
  return (
    <div className="page-container">
      <div className="card">
        <h2>Doctor Consultation Panel</h2>
        <p className="subtitle">
          Manage patient visit progression (booked → checked-in → in-consultation → completed)
          and clinic availability.
        </p>
        <div className="placeholder-box">
          <h3>Status Updates</h3>
          <p>
            Select a patient appointment to advance their consultation status or toggle
            availability via the Doctor API endpoints.
          </p>
        </div>
      </div>
    </div>
  );
}
