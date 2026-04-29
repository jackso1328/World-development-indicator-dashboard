import { useState, useMemo } from 'react'
import { PredictionChart, MetricCard } from '../components/Charts'

/* ─── Simple Linear Regression ─── */
function linearRegression(points) {
  const n = points.length
  if (n < 2) return { slope: 0, intercept: 0, r2: 0 }
  const sx = points.reduce((s, p) => s + p.x, 0)
  const sy = points.reduce((s, p) => s + p.y, 0)
  const sxy = points.reduce((s, p) => s + p.x * p.y, 0)
  const sx2 = points.reduce((s, p) => s + p.x ** 2, 0)
  const sy2 = points.reduce((s, p) => s + p.y ** 2, 0)
  const mx = sx / n, my = sy / n
  const slope = (n * sxy - sx * sy) / (n * sx2 - sx ** 2)
  const intercept = my - slope * mx
  // R²
  const ssRes = points.reduce((s, p) => s + (p.y - (slope * p.x + intercept)) ** 2, 0)
  const ssTot = points.reduce((s, p) => s + (p.y - my) ** 2, 0)
  const r2 = ssTot > 0 ? 1 - ssRes / ssTot : 0
  // Standard error for confidence interval
  const se = Math.sqrt(ssRes / Math.max(n - 2, 1))
  return { slope, intercept, r2, se, mx, sx2: sx2 / n - mx ** 2, n }
}

function predict(reg, x) {
  const val = reg.slope * x + reg.intercept
  // Prediction interval (approximate 95%)
  const tVal = 2.0 // approx t for 95% CI
  const dist = (x - reg.mx) ** 2
  const margin = tVal * reg.se * Math.sqrt(1 + 1 / reg.n + dist / (reg.n * reg.sx2))
  return { value: val, lower: val - margin, upper: val + margin }
}

/* ─── Indicator labels for display ─── */
const INDICATOR_OPTIONS = [
  { key: 'gdp_per_capita', label: 'GDP per Capita (US$)', unit: 'US$' },
  { key: 'life_expectancy', label: 'Life Expectancy (years)', unit: 'years' },
  { key: 'internet_users', label: 'Internet Users (%)', unit: '%' },
  { key: 'electricity_access', label: 'Electricity Access (%)', unit: '%' },
  { key: 'tertiary_enrollment', label: 'Tertiary Enrollment (%)', unit: '%' },
  { key: 'mobile_subs', label: 'Mobile Subscriptions (per 100)', unit: '' },
  { key: 'child_mortality', label: 'Under-5 Mortality (per 1K)', unit: '' },
  { key: 'trade_pct', label: 'Trade (% of GDP)', unit: '% GDP' },
  { key: 'services_pct', label: 'Services (% of GDP)', unit: '% GDP' },
  { key: 'agriculture_pct', label: 'Agriculture (% of GDP)', unit: '% GDP' },
  { key: 'urban_pop', label: 'Urban Population (%)', unit: '%' },
  { key: 'female_labor', label: 'Female Labor Participation (%)', unit: '%' },
  { key: 'health_spending', label: 'Health Expenditure (% GDP)', unit: '% GDP' },
  { key: 'broadband_subs', label: 'Broadband Subscriptions (per 100)', unit: '' },
  { key: 'rd_spending', label: 'R&D Expenditure (% GDP)', unit: '% GDP' },
]

const PREDICTION_YEARS = [2025, 2026, 2027, 2028, 2029, 2030]

export default function Predictions({ data, selectedCountries, colorMap }) {
  const [selectedCountry, setSelectedCountry] = useState(selectedCountries[0] || 'India')
  const [selectedIndicator, setSelectedIndicator] = useState('gdp_per_capita')

  const indOption = INDICATOR_OPTIONS.find(o => o.key === selectedIndicator)

  const { historical, predictions, regression } = useMemo(() => {
    const countryData = data.data
      .filter(d => d.country === selectedCountry && d[selectedIndicator] != null)
      .sort((a, b) => a.year - b.year)

    // Use last 15 years for regression (or all available)
    const recentData = countryData.slice(-15)
    const points = recentData.map(d => ({ x: d.year, y: d[selectedIndicator] }))
    const reg = linearRegression(points)

    const hist = countryData.map(d => ({ year: d.year, value: d[selectedIndicator] }))
    const preds = PREDICTION_YEARS.map(year => {
      const p = predict(reg, year)
      return { year, value: Math.max(0, p.value), lower: Math.max(0, p.lower), upper: p.upper }
    })

    return { historical: hist, predictions: preds, regression: reg }
  }, [data, selectedCountry, selectedIndicator])

  const latestValue = historical[historical.length - 1]?.value || 0
  const predictedFinal = predictions[predictions.length - 1]?.value || 0
  const changePercent = latestValue > 0 ? ((predictedFinal - latestValue) / latestValue) * 100 : 0

  return (
    <div>
      <div className="page-header">
        <h1>
          <span style={{ marginRight: '0.5rem' }}>🔮</span>
          <span className="gradient-text">Predict the Future</span>
        </h1>
        <p className="subtitle">
          Select a country and indicator to see historical trends with projected values through 2030.
          Predictions use linear regression fitted to the most recent 15 years of data.
        </p>
      </div>

      {/* Controls */}
      <div style={{
        display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '2rem',
        animation: 'fadeSlideUp 0.5s var(--ease-out) 0.1s both'
      }}>
        <div className="filter-group">
          <span className="filter-label">Country</span>
          <select className="filter-select" value={selectedCountry}
            onChange={e => setSelectedCountry(e.target.value)}
            style={{ minWidth: 200 }}>
            {data.metadata.countries.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <span className="filter-label">Indicator</span>
          <select className="filter-select" value={selectedIndicator}
            onChange={e => setSelectedIndicator(e.target.value)}
            style={{ minWidth: 280 }}>
            {INDICATOR_OPTIONS.map(o => (
              <option key={o.key} value={o.key}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metrics-row stagger">
        <MetricCard icon="📈" value={latestValue > 1000 ? `${(latestValue / 1000).toFixed(1)}K` : latestValue.toFixed(1)}
          label={`Current (${historical[historical.length - 1]?.year || '?'})`} color="#4361EE" delay={0} />
        <MetricCard icon="🔮" value={predictedFinal > 1000 ? `${(predictedFinal / 1000).toFixed(1)}K` : predictedFinal.toFixed(1)}
          label="Predicted (2030)" color="#F72585" delay={0.05} change={changePercent} />
        <MetricCard icon="📐" value={`${(regression.r2 * 100).toFixed(0)}%`}
          label="Model Fit (R²)" color="#7B2FF7" delay={0.1} />
        <MetricCard icon="📊" value={regression.slope > 0 ? `+${regression.slope.toFixed(2)}` : regression.slope.toFixed(2)}
          label="Trend per Year" color={regression.slope > 0 ? '#06D6A0' : '#EF476F'} delay={0.15} />
      </div>

      {/* Prediction Chart */}
      <PredictionChart
        historicalData={historical}
        predictions={predictions}
        title={`${indOption?.label || selectedIndicator} — ${selectedCountry}`}
        subtitle="Solid blue = historical data. Dashed pink = prediction. Shaded area = 95% confidence interval."
        unit={indOption?.unit || ''} />

      {/* Prediction Table */}
      <div className="chart-container" style={{ animation: 'fadeSlideUp 0.5s var(--ease-out) 0.4s both' }}>
        <div className="chart-title">📋 Predicted Values</div>
        <div className="chart-subtitle">Linear regression projections with 95% confidence bounds</div>
        <table style={{
          width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', marginTop: '0.8rem'
        }}>
          <thead>
            <tr style={{ borderBottom: '2px solid rgba(0,0,0,0.06)' }}>
              <th style={{ padding: '0.6rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>Year</th>
              <th style={{ padding: '0.6rem', textAlign: 'right', color: '#F72585', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>Predicted</th>
              <th style={{ padding: '0.6rem', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>Lower Bound</th>
              <th style={{ padding: '0.6rem', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>Upper Bound</th>
              <th style={{ padding: '0.6rem', textAlign: 'right', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: 1 }}>Change</th>
            </tr>
          </thead>
          <tbody>
            {predictions.map((p, i) => {
              const changeFromLatest = latestValue > 0 ? ((p.value - latestValue) / latestValue) * 100 : 0
              return (
                <tr key={p.year} style={{
                  borderBottom: '1px solid rgba(0,0,0,0.04)',
                  animation: `fadeSlideUp 0.3s ease ${i * 0.06}s both`
                }}>
                  <td style={{ padding: '0.6rem', fontWeight: 700, fontFamily: 'Outfit', color: '#F72585' }}>{p.year}</td>
                  <td style={{ padding: '0.6rem', textAlign: 'right', fontWeight: 600 }}>{p.value > 1000 ? `${(p.value / 1000).toFixed(2)}K` : p.value.toFixed(2)}</td>
                  <td style={{ padding: '0.6rem', textAlign: 'right', color: 'var(--text-muted)' }}>{p.lower > 1000 ? `${(p.lower / 1000).toFixed(2)}K` : p.lower.toFixed(2)}</td>
                  <td style={{ padding: '0.6rem', textAlign: 'right', color: 'var(--text-muted)' }}>{p.upper > 1000 ? `${(p.upper / 1000).toFixed(2)}K` : p.upper.toFixed(2)}</td>
                  <td style={{
                    padding: '0.6rem', textAlign: 'right', fontWeight: 600,
                    color: changeFromLatest >= 0 ? '#06D6A0' : '#EF476F'
                  }}>
                    {changeFromLatest >= 0 ? '↑' : '↓'} {Math.abs(changeFromLatest).toFixed(1)}%
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Model info */}
      <div className="insight-box" style={{ animation: 'fadeSlideUp 0.5s var(--ease-out) 0.5s both' }}>
        <span className="insight-icon">🧮</span>
        <div>
          <strong>Model Details:</strong> Linear regression fitted on {regression.n || 0} data points
          (last 15 years). R² = {(regression.r2 * 100).toFixed(1)}%
          {regression.r2 > 0.7 ? ' — strong model fit, predictions are reliable.' :
            regression.r2 > 0.4 ? ' — moderate fit, interpret predictions with caution.' :
              ' — weak fit, this indicator may not follow a linear trend.'}
          <br />
          <em style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Note: Real-world predictions depend on countless factors beyond historical trends.
            These projections assume the current trajectory continues.
          </em>
        </div>
      </div>
    </div>
  )
}
