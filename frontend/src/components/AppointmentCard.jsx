const STATUS_COLORS = {
  booked: { bg: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { bg: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { bg: '#ffedd5', color: '#c2410c' },
  completed: { bg: '#dcfce7', color: '#15803d' },
  cancelled: { bg: '#e5e7eb', color: '#4b5563' },
};

function formatDateDDMMYYYY(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || { bg: '#e5e7eb', color: '#374151' };

  return (
    <div className="appointment-card">
      <div className="card-header">
        <span className="appointment-no">{appointmentNo}</span>
        <div className="card-badges">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="card-body">
        <p>
          <strong>Doctor:</strong> {doctorName}
        </p>
        <p>
          <strong>Date:</strong> {formatDateDDMMYYYY(date)}
        </p>
        <p>
          <strong>Time Slot:</strong> {timeSlot}
        </p>
        <p>
          <strong>Visit Type:</strong> {visitType}
        </p>
        <p>
          <strong>Fee:</strong> ₹{fee}
        </p>
      </div>

      {status === 'booked' && (
        <div className="card-footer">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
