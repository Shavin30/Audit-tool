const Section = ({ title, subtitle, children, action }) => (
  <section className="section">
    <div className="section__head">
      <div>
        <h2>{title}</h2>
        {subtitle && <p className="section__subtitle">{subtitle}</p>}
      </div>
      {action && <div className="section__action">{action}</div>}
    </div>
    <div className="section__body">{children}</div>
  </section>
)

export default Section
