const MetricCard = ({ label, value, helper }) => (
  <div className="metric-card">
    <p className="metric-card__label">{label}</p>
    <p className="metric-card__value">{value}</p>
    {helper && <p className="metric-card__helper">{helper}</p>}
  </div>
)

export default MetricCard
