import MetricCard from './MetricCard'

const MetricGrid = ({ items }) => (
  <div className="metric-grid">
    {items.map((item) => (
      <MetricCard key={item.label} label={item.label} value={item.value} helper={item.helper} />
    ))}
  </div>
)

export default MetricGrid
