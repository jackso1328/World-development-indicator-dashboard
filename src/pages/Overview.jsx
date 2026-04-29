import { MultiLineChart, MetricCard, CountryRadar } from '../components/Charts'

const STORY_COLORS = {
  infrastructure: '#4361EE',
  structural: '#F77F00',
  education: '#7B2FF7',
  gender: '#F72585',
  technology: '#4CC9F0',
  health: '#EF476F',
  business: '#06D6A0',
}

const STORY_DESCRIPTIONS = {
  infrastructure: 'Can nations build their way to prosperity? Electricity, roads, and logistics form the backbone.',
  structural: 'The shift from farms to factories to offices — the metamorphosis every developing nation must undergo.',
  education: 'Human capital is the compounding interest of nations. Education is the ultimate long-term investment.',
  gender: "You can't win the economic race with half your team benched. Women's inclusion is an economic multiplier.",
  technology: 'The internet changed everything. Digital leapfrogging is rewriting the development playbook.',
  health: "A sick workforce can't build a strong economy. Health is the foundation that everything else stands on.",
  business: 'No country developed in isolation. Capital flows where friction is lowest.',
}

export default function Overview({ data, filteredData, selectedCountries, colorMap, onNavigate }) {
  const stories = data.metadata.stories
  const latestYear = Math.max(...data.metadata.years)
  const latestData = data.data.filter(d => d.year === latestYear)

  const avgGDP = latestData.reduce((s, d) => s + (d.gdp_per_capita || 0), 0) / latestData.length
  const avgLife = latestData.reduce((s, d) => s + (d.life_expectancy || 0), 0) / latestData.length
  const avgInternet = latestData.reduce((s, d) => s + (d.internet_users || 0), 0) / latestData.length

  // Radar data: latest year for selected countries
  const radarData = latestData.filter(d => selectedCountries.includes(d.country))

  return (
    <div>
      {/* Hero */}
      <div className="overview-hero">
        <h1>Global Development<br />Visual Storytelling</h1>
        <p className="hero-subtitle">
          Exploring how nations grow through 7 interconnected data stories — from infrastructure
          and education to health and trade. Built on World Bank indicators spanning {data.metadata.years.length} years
          across {data.metadata.countries.length} countries.
        </p>
      </div>

      {/* Metrics */}
      <div className="metrics-row stagger">
        <MetricCard icon="🌍" value={data.metadata.countries.length} label="Countries Analyzed" color="#4361EE" delay={0} />
        <MetricCard icon="📅" value={`${data.metadata.years[0]}–${latestYear}`} label="Time Period" color="#7B2FF7" delay={0.05} />
        <MetricCard icon="📊" value="39" label="Indicators Tracked" color="#F72585" delay={0.1} />
        <MetricCard icon="💰" value={`$${(avgGDP / 1000).toFixed(1)}K`} label={`Avg GDP/Capita (${latestYear})`} color="#F77F00" delay={0.15} />
        <MetricCard icon="❤️" value={`${avgLife.toFixed(0)}yr`} label="Avg Life Expectancy" color="#EF476F" delay={0.2} />
        <MetricCard icon="💻" value={`${avgInternet.toFixed(0)}%`} label="Avg Internet Access" color="#4CC9F0" delay={0.25} />
      </div>

      {/* GDP chart */}
      <MultiLineChart data={filteredData} indicator="gdp_per_capita" countries={selectedCountries}
        colorMap={colorMap} title="GDP Per Capita — A Global Snapshot"
        subtitle="Constant 2015 US$ — How selected countries compare in wealth creation" unit="US$" height={380} />

      {/* RADAR: country comparison across key indicators */}
      <CountryRadar data={radarData}
        indicators={['gdp_per_capita', 'life_expectancy', 'internet_users', 'tertiary_enrollment', 'trade_pct', 'electricity_access']}
        labels={['GDP/Capita', 'Life Expectancy', 'Internet', 'Education', 'Trade', 'Electricity']}
        countries={selectedCountries.slice(0, 6)} colorMap={colorMap}
        title="🕸️ Country Comparison Radar — Latest Year"
        subtitle="Normalized 0-100 scale. Bigger area = more developed across all dimensions." />

      {/* Story Cards */}
      <h2 className="section-title" style={{ marginTop: '2rem' }}>
        <span>📖</span> The 7 Development Stories
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '1.2rem', maxWidth: '640px' }}>
        Each story uses unique visualizations tailored to the data. Click to explore.
      </p>

      <div className="story-cards-grid stagger">
        {Object.entries(stories).map(([id, story], idx) => (
          <div key={id} className="story-card" onClick={() => onNavigate(id)}
            style={{ animation: `fadeScaleIn 0.5s var(--ease-out) ${idx * 0.06}s both` }}>
            <div style={{
              position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
              background: STORY_COLORS[id], opacity: 0, transition: 'opacity 0.3s ease'
            }} className="card-accent" />
            <div className="card-icon">{story.icon}</div>
            <div className="card-number">Story {idx + 1}</div>
            <div className="card-title" style={{ color: STORY_COLORS[id] }}>{story.title}</div>
            <div className="card-desc">{STORY_DESCRIPTIONS[id]}</div>
            <style>{`.story-card:hover .card-accent { opacity: 1 !important; }`}</style>
          </div>
        ))}
      </div>
    </div>
  )
}
