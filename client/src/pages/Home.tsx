const features = [
  {
    icon: '↗',
    title: 'Understand your costs',
    description: 'See how workload volume and token usage affect your estimated AI spend.',
  },
  {
    icon: '◇',
    title: 'Compare model options',
    description: 'Prepare to compare models against your quality, speed, and budget needs.',
  },
  {
    icon: '✦',
    title: 'Find savings opportunities',
    description: 'Explore ways to reduce costs without ignoring your application requirements.',
  },
]

const steps = [
  ['01', 'Describe your workload', 'Tell us what your application does and how often it uses AI.'],
  ['02', 'Review the analysis', 'Compare estimated costs and suitable model alternatives.'],
  ['03', 'Make an informed choice', 'Use the results to decide where optimization may help.'],
]

export default function Home() {
  return (
    <main>
      <section className="hero page-width" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><span className="sparkle">✦</span> SMARTER AI COST OPTIMIZATION</div>
          <h1>Stop overpaying<br />for <span>AI APIs.</span></h1>
          <p className="hero-description">
            Understand your LLM spending, compare model options, and discover
            opportunities to make your AI workloads more cost-effective.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#get-started">Explore the project <span>→</span></a>
            <a className="button button-secondary" href="#how-it-works">How it works</a>
          </div>
          <div className="mini-stats">
            <div><strong>Clear</strong><span>Cost visibility</span></div>
            <div><strong>Smart</strong><span>Model comparison</span></div>
            <div><strong>Useful</strong><span>Usage insights</span></div>
          </div>
        </div>

        <div className="preview-wrap" aria-label="Illustrative cost dashboard preview">
          <div className="preview-card">
            <div className="preview-top">
              <div><span className="muted-label">MONTHLY AI SPEND</span><h2>$2,450<span className="decimal">.00</span></h2></div>
              <span className="demo-pill">DEMO PREVIEW</span>
            </div>
            <div className="chart-label"><span>Current estimated spend</span><strong>$2,450</strong></div>
            <div className="bar-track"><div className="bar-current" /></div>
            <div className="chart-label"><span>Illustrative optimized spend</span><strong>$1,470</strong></div>
            <div className="bar-track"><div className="bar-optimized" /></div>
            <div className="savings-panel">
              <span>Potential monthly difference</span>
              <strong>$980.00</strong>
              <small>Example only · 40% illustrative reduction</small>
            </div>
            <p className="disclaimer">Sample figures for interface demonstration, not live pricing.</p>
          </div>
          <div className="floating-chip"><span>✦</span> Make every token count</div>
        </div>
      </section>

      <section className="section section-soft" id="features">
        <div className="section-heading">
          <span className="section-kicker">WHY OPTILLM</span>
          <h2>Make your AI spending smarter.</h2>
          <p>A clear starting point for understanding and optimizing LLM costs.</p>
        </div>
        <div className="feature-grid page-width">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <div className="feature-icon">{feature.icon}</div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="section-heading">
          <span className="section-kicker">A SIMPLE WORKFLOW</span>
          <h2>How OptiLLM will work</h2>
          <p>From workload details to a more informed model decision.</p>
        </div>
        <div className="steps-grid page-width">
          {steps.map(([number, title, description]) => (
            <article className="step-card" key={number}>
              <span className="step-number">{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="get-started" id="get-started">
        <div>
          <span className="section-kicker">DAY 1 FOUNDATION</span>
          <h2>Your smarter AI spending journey starts here.</h2>
          <p>The interface is ready. Workload intake and cost calculations are planned for the next development steps.</p>
        </div>
        <span className="coming-soon">Workload analyzer · Coming next</span>
      </section>

      <footer className="footer"><span className="footer-brand">OptiLLM</span><span>Built for smarter AI spending.</span><span>Day 1 prototype</span></footer>
    </main>
  )
}
