const priorityLabel = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

const Recommendations = ({ items }) => (
  <div className="recommendations">
    {items.map((item, index) => (
      <div className="recommendation" key={`${item.title}-${index}`}>
        <div className={`priority priority--${item.priority}`}>
          {priorityLabel[item.priority] || 'Priority'}
        </div>
        <div>
          <h3>{item.title}</h3>
          {item.reason && <p>{item.reason}</p>}
        </div>
      </div>
    ))}
  </div>
)

export default Recommendations
