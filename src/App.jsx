import { useState, useEffect } from 'react'
import './index.css'
import Sidebar from './components/Sidebar'
import Overview from './pages/Overview'
import StoryPage from './pages/StoryPage'
import Predictions from './pages/Predictions'

const CHART_COLORS = [
  '#4361EE', '#F72585', '#4CC9F0', '#06D6A0', '#F77F00',
  '#7B2FF7', '#EF476F', '#118AB2', '#FFD166', '#2EC4B6',
  '#E71D36', '#8338EC'
]

function App() {
  const [data, setData] = useState(null)
  const [activePage, setActivePage] = useState('overview')
  const [selectedCountries, setSelectedCountries] = useState([])
  const [yearRange, setYearRange] = useState([2000, 2024])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/data.json')
      .then(res => res.json())
      .then(d => {
        setData(d)
        setSelectedCountries(d.metadata.default_countries)
        setLoading(false)
      })
      .catch(err => {
        console.error('Failed to load data:', err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: '100vh', fontFamily: 'Outfit, sans-serif', fontSize: '1.2rem',
        color: '#4361EE', gap: '0.8rem'
      }}>
        <div style={{
          width: 32, height: 32, border: '3px solid rgba(67,97,238,0.15)',
          borderTopColor: '#4361EE', borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
        Loading Global Development Data...
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (!data) return <div>Error loading data.</div>

  const filteredData = data.data.filter(row =>
    selectedCountries.includes(row.country) &&
    row.year >= yearRange[0] && row.year <= yearRange[1]
  )

  const toggleCountry = (country) => {
    setSelectedCountries(prev =>
      prev.includes(country)
        ? prev.filter(c => c !== country)
        : [...prev, country]
    )
  }

  const colorMap = {}
  selectedCountries.forEach((c, i) => {
    colorMap[c] = CHART_COLORS[i % CHART_COLORS.length]
  })

  const pages = [
    { id: 'overview', icon: '🏠', label: 'Overview' },
    { id: 'infrastructure', icon: '🏗️', label: '1. Infrastructure' },
    { id: 'structural', icon: '🏭', label: '2. Structural Change' },
    { id: 'education', icon: '📚', label: '3. Education' },
    { id: 'gender', icon: '⚖️', label: '4. Gender & Inclusion' },
    { id: 'technology', icon: '💻', label: '5. Technology' },
    { id: 'health', icon: '❤️', label: '6. Health' },
    { id: 'business', icon: '🌐', label: '7. Business & Trade' },
    { id: 'predictions', icon: '🔮', label: 'Predictions' },
  ]

  const renderPage = () => {
    if (activePage === 'overview') {
      return (
        <Overview
          data={data}
          filteredData={filteredData}
          selectedCountries={selectedCountries}
          colorMap={colorMap}
          onNavigate={setActivePage}
        />
      )
    }
    if (activePage === 'predictions') {
      return (
        <Predictions
          data={data}
          selectedCountries={selectedCountries}
          colorMap={colorMap}
        />
      )
    }
    return (
      <StoryPage
        storyId={activePage}
        data={data}
        filteredData={filteredData}
        selectedCountries={selectedCountries}
        colorMap={colorMap}
        yearRange={yearRange}
      />
    )
  }

  const showFilters = activePage !== 'overview' && activePage !== 'predictions'

  return (
    <div className="app-layout">
      <Sidebar
        pages={pages}
        activePage={activePage}
        onNavigate={setActivePage}
      />
      <main className="main-content">
        {showFilters && (
          <div className="filter-bar">
            <div className="filter-group">
              <span className="filter-label">Countries</span>
              <div className="country-pills">
                {data.metadata.default_countries.map((c, i) => (
                  <button
                    key={c}
                    className={`country-pill ${selectedCountries.includes(c) ? 'active' : ''}`}
                    style={{
                      borderColor: CHART_COLORS[i % CHART_COLORS.length],
                      background: selectedCountries.includes(c)
                        ? CHART_COLORS[i % CHART_COLORS.length] : 'transparent',
                      color: selectedCountries.includes(c) ? '#fff'
                        : CHART_COLORS[i % CHART_COLORS.length]
                    }}
                    onClick={() => toggleCountry(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="filter-group">
              <span className="filter-label">Year Range</span>
              <div className="year-slider-container">
                <span className="year-display">{yearRange[0]}</span>
                <input
                  type="range"
                  className="year-slider"
                  min={2000}
                  max={2024}
                  value={yearRange[0]}
                  onChange={e => setYearRange([+e.target.value, yearRange[1]])}
                />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>to</span>
                <input
                  type="range"
                  className="year-slider"
                  min={2000}
                  max={2024}
                  value={yearRange[1]}
                  onChange={e => setYearRange([yearRange[0], +e.target.value])}
                />
                <span className="year-display">{yearRange[1]}</span>
              </div>
            </div>
          </div>
        )}
        {renderPage()}
      </main>
    </div>
  )
}

export default App
