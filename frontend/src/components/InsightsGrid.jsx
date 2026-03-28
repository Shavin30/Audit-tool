import InsightCard from './InsightCard'

const InsightsGrid = ({ insights }) => (
  <div className="insights-grid">
    {insights.map((insight) => (
      <InsightCard key={insight.title} title={insight.title} body={insight.body} />
    ))}
  </div>
)

export default InsightsGrid
