import { useState, useEffect, useMemo } from 'react'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ComposedChart, ReferenceLine
} from 'recharts'

/* ═══════ SHARED ═══════ */
const axisStyle = { fontSize: 11, fontFamily: 'Inter, sans-serif', fill: '#9CA3AF' }

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null
  return (
    <div className="custom-tooltip">
      <div className="tooltip-title">{label}</div>
      {payload.map((entry, i) => (
        <div key={i} className="tooltip-row">
          <span className="tooltip-dot" style={{ background: entry.color || entry.fill }} />
          <span className="tooltip-label">{entry.name}</span>
          <span className="tooltip-value">
            {typeof entry.value === 'number' ? entry.value.toLocaleString(undefined, { maximumFractionDigits: 1 }) : entry.value}
            {unit ? ` ${unit}` : ''}
          </span>
        </div>
      ))}
    </div>
  )
}

function ChartLegend({ countries, colorMap }) {
  return (
    <div className="chart-legend">
      {countries.map(c => (
        <div key={c} className="legend-item">
          <span className="legend-dot" style={{ background: colorMap[c] }} />
          <span>{c}</span>
        </div>
      ))}
    </div>
  )
}

function fmtVal(v) {
  if (v == null) return 'N/A'
  if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(1) + 'M'
  if (Math.abs(v) >= 1e3) return (v / 1e3).toFixed(1) + 'K'
  return typeof v === 'number' ? v.toFixed(1) : v
}

/* ═══════ 1. MULTI-LINE CHART ═══════ */
export function MultiLineChart({ data, indicator, countries, colorMap, title, subtitle, unit, height = 340 }) {
  const chartData = useMemo(() => {
    const years = [...new Set(data.map(d => d.year))].sort()
    return years.map(year => {
      const row = { year }
      countries.forEach(c => {
        const m = data.find(d => d.country === c && d.year === year)
        if (m) row[c] = m[indicator]
      })
      return row
    })
  }, [data, indicator, countries])

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
          <XAxis dataKey="year" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={55} tickFormatter={fmtVal} />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          {countries.map(c => (
            <Line key={c} type="monotone" dataKey={c} stroke={colorMap[c]}
              strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 0 }} connectNulls />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <ChartLegend countries={countries} colorMap={colorMap} />
    </div>
  )
}

/* ═══════ 2. AREA CHART ═══════ */
export function MultiAreaChart({ data, indicator, countries, colorMap, title, subtitle, unit, height = 340 }) {
  const chartData = useMemo(() => {
    const years = [...new Set(data.map(d => d.year))].sort()
    return years.map(year => {
      const row = { year }
      countries.forEach(c => {
        const m = data.find(d => d.country === c && d.year === year)
        if (m) row[c] = m[indicator]
      })
      return row
    })
  }, [data, indicator, countries])

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <defs>
            {countries.map(c => (
              <linearGradient key={c} id={`ag-${c.replace(/\W/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colorMap[c]} stopOpacity={0.3} />
                <stop offset="100%" stopColor={colorMap[c]} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
          <XAxis dataKey="year" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={55} />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          {countries.map(c => (
            <Area key={c} type="monotone" dataKey={c} stroke={colorMap[c]} strokeWidth={2}
              fill={`url(#ag-${c.replace(/\W/g, '')})`} connectNulls />
          ))}
        </AreaChart>
      </ResponsiveContainer>
      <ChartLegend countries={countries} colorMap={colorMap} />
    </div>
  )
}

/* ═══════ 3. STACKED AREA (single country, multiple indicators) ═══════ */
export function StackedAreaChart({ data, indicators, labels, colors, title, subtitle, height = 340 }) {
  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
          <XAxis dataKey="year" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={55} />
          <Tooltip content={<CustomTooltip unit="%" />} />
          {indicators.map((ind, i) => (
            <Area key={ind} type="monotone" dataKey={ind} stackId="1"
              name={labels[i]} stroke={colors[i]} fill={colors[i]} fillOpacity={0.75} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/* ═══════ 4. RADAR CHART ═══════ */
export function CountryRadar({ data, indicators, labels, countries, colorMap, title, subtitle, height = 400 }) {
  // Normalize all indicators to 0-100 scale
  const chartData = useMemo(() => {
    const mins = {}, maxs = {}
    indicators.forEach(ind => {
      const vals = data.filter(d => d[ind] != null).map(d => d[ind])
      mins[ind] = Math.min(...vals)
      maxs[ind] = Math.max(...vals)
    })
    return labels.map((label, i) => {
      const ind = indicators[i]
      const row = { indicator: label }
      countries.forEach(c => {
        const match = data.find(d => d.country === c)
        if (match && match[ind] != null) {
          const range = maxs[ind] - mins[ind]
          row[c] = range > 0 ? ((match[ind] - mins[ind]) / range) * 100 : 50
        }
      })
      return row
    })
  }, [data, indicators, labels, countries])

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <ResponsiveContainer width="100%" height={height}>
        <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="rgba(0,0,0,0.08)" />
          <PolarAngleAxis dataKey="indicator" tick={{ fontSize: 10, fill: '#6B7280' }} />
          <PolarRadiusAxis tick={false} axisLine={false} />
          {countries.map(c => (
            <Radar key={c} name={c} dataKey={c} stroke={colorMap[c]}
              fill={colorMap[c]} fillOpacity={0.12} strokeWidth={2} dot={{ r: 3, fill: colorMap[c] }} />
          ))}
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
      <ChartLegend countries={countries} colorMap={colorMap} />
    </div>
  )
}

/* ═══════ 5. GAUGE CHARTS ═══════ */
export function GaugeGrid({ data, indicator, countries, colorMap, title, subtitle, unit = '%', maxVal = 100 }) {
  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '1rem', padding: '1rem 0' }}>
        {countries.map(c => {
          const row = data.filter(d => d.country === c).sort((a, b) => b.year - a.year)[0]
          const val = row?.[indicator] || 0
          const pct = Math.min((val / maxVal) * 100, 100)
          const color = colorMap[c]
          return (
            <div key={c} style={{ textAlign: 'center' }}>
              <svg viewBox="0 0 120 80" style={{ width: '100%', maxWidth: 140 }}>
                <path d="M 10 70 A 50 50 0 0 1 110 70" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="10" strokeLinecap="round" />
                <path d="M 10 70 A 50 50 0 0 1 110 70" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={`${pct * 1.57} 157`}
                  style={{ transition: 'stroke-dasharray 1.5s cubic-bezier(0.16, 1, 0.3, 1)' }} />
                <text x="60" y="65" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="Outfit" fill={color}>
                  {fmtVal(val)}{unit === '%' ? '%' : ''}
                </text>
              </svg>
              <div style={{ fontSize: '0.72rem', color: '#6B7280', fontWeight: 500, marginTop: -4 }}>{c}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ═══════ 6. BUMP CHART (ranking over time) ═══════ */
export function BumpChart({ data, indicator, countries, colorMap, title, subtitle, height = 340 }) {
  const chartData = useMemo(() => {
    const years = [...new Set(data.map(d => d.year))].sort()
    return years.map(year => {
      const yearData = countries.map(c => {
        const m = data.find(d => d.country === c && d.year === year)
        return { country: c, value: m?.[indicator] || 0 }
      }).sort((a, b) => b.value - a.value)
      const row = { year }
      yearData.forEach((d, i) => { row[d.country] = i + 1 })
      return row
    })
  }, [data, indicator, countries])

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={chartData} margin={{ top: 10, right: 20, bottom: 5, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
          <XAxis dataKey="year" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis reversed tick={axisStyle} tickLine={false} axisLine={false} width={30}
            domain={[1, countries.length]} ticks={countries.map((_, i) => i + 1)}
            tickFormatter={v => `#${v}`} />
          <Tooltip content={<CustomTooltip />} />
          {countries.map(c => (
            <Line key={c} type="bump" dataKey={c} stroke={colorMap[c]}
              strokeWidth={3} dot={{ r: 5, fill: colorMap[c], strokeWidth: 2, stroke: '#fff' }}
              connectNulls />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <ChartLegend countries={countries} colorMap={colorMap} />
    </div>
  )
}

/* ═══════ 7. LOLLIPOP CHART ═══════ */
export function LollipopChart({ data, title, subtitle, unit, height }) {
  // data: [{ name, value, color }]
  const sorted = [...data].sort((a, b) => b.value - a.value)
  const maxVal = Math.max(...sorted.map(d => d.value), 1)
  const barH = 36
  const computedHeight = height || Math.max(sorted.length * barH + 60, 200)

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <div style={{ padding: '0.5rem 0' }}>
        {sorted.map((d, i) => (
          <div key={d.name} style={{
            display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem',
            animation: `fadeSlideUp 0.4s var(--ease-out) ${i * 0.05}s both`
          }}>
            <span style={{ width: 100, fontSize: '0.78rem', color: '#6B7280', textAlign: 'right', flexShrink: 0 }}>
              {d.name}
            </span>
            <div style={{ flex: 1, position: 'relative', height: 6 }}>
              <div style={{
                position: 'absolute', top: 0, left: 0, height: '100%', borderRadius: 3,
                background: `linear-gradient(90deg, ${d.color}22, ${d.color})`,
                width: `${(d.value / maxVal) * 100}%`,
                transition: 'width 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }} />
              <div style={{
                position: 'absolute', top: '50%', transform: 'translateY(-50%)',
                left: `${(d.value / maxVal) * 100}%`,
                width: 14, height: 14, borderRadius: '50%', background: d.color,
                border: '2px solid #fff', boxShadow: `0 0 6px ${d.color}44`,
                transition: 'left 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
              }} />
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: d.color, minWidth: 50 }}>
              {fmtVal(d.value)}{unit || ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══════ 8. DUMBBELL CHART (male vs female) ═══════ */
export function DumbbellChart({ data, title, subtitle }) {
  // data: [{ name, female, male, colorF, colorM }]
  const maxVal = Math.max(...data.flatMap(d => [d.female, d.male]), 1)

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <div style={{ padding: '1rem 0' }}>
        {data.map((d, i) => {
          const leftPct = (Math.min(d.female, d.male) / maxVal) * 100
          const rightPct = (Math.max(d.female, d.male) / maxVal) * 100
          const gap = (d.male - d.female).toFixed(1)
          return (
            <div key={d.name} style={{
              display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem',
              animation: `fadeSlideUp 0.4s var(--ease-out) ${i * 0.06}s both`
            }}>
              <span style={{ width: 90, fontSize: '0.75rem', color: '#6B7280', textAlign: 'right', flexShrink: 0 }}>
                {d.name}
              </span>
              <div style={{ flex: 1, position: 'relative', height: 20 }}>
                {/* Connecting line */}
                <div style={{
                  position: 'absolute', top: '50%', transform: 'translateY(-50%)', height: 3,
                  left: `${leftPct}%`, width: `${rightPct - leftPct}%`,
                  background: 'linear-gradient(90deg, #F72585, #4361EE)', borderRadius: 2, opacity: 0.4
                }} />
                {/* Female dot */}
                <div style={{
                  position: 'absolute', top: '50%', transform: 'translate(-50%,-50%)',
                  left: `${(d.female / maxVal) * 100}%`,
                  width: 16, height: 16, borderRadius: '50%', background: '#F72585',
                  border: '2px solid #fff', boxShadow: '0 2px 6px rgba(247,37,133,0.3)',
                  zIndex: 2
                }} />
                {/* Male dot */}
                <div style={{
                  position: 'absolute', top: '50%', transform: 'translate(-50%,-50%)',
                  left: `${(d.male / maxVal) * 100}%`,
                  width: 16, height: 16, borderRadius: '50%', background: '#4361EE',
                  border: '2px solid #fff', boxShadow: '0 2px 6px rgba(67,97,238,0.3)',
                  zIndex: 2
                }} />
              </div>
              <span style={{ fontSize: '0.7rem', color: gap > 0 ? '#EF476F' : '#06D6A0', fontWeight: 600, minWidth: 45 }}>
                Gap: {gap > 0 ? '+' : ''}{gap}%
              </span>
            </div>
          )
        })}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: '0.5rem', fontSize: '0.75rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#F72585' }} /> Female
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#4361EE' }} /> Male
          </span>
        </div>
      </div>
    </div>
  )
}

/* ═══════ 9. HEATMAP ═══════ */
export function HeatmapChart({ data, indicator, countries, title, subtitle, height = 350 }) {
  const years = [...new Set(data.map(d => d.year))].sort()
  const grid = useMemo(() => {
    const vals = data.filter(d => d[indicator] != null).map(d => d[indicator])
    const min = Math.min(...vals), max = Math.max(...vals)
    return countries.map(c => ({
      country: c,
      cells: years.map(y => {
        const m = data.find(d => d.country === c && d.year === y)
        const v = m?.[indicator] ?? null
        const norm = v != null && max > min ? (v - min) / (max - min) : 0
        return { year: y, value: v, norm }
      })
    }))
  }, [data, indicator, countries, years])

  const getColor = (norm) => {
    if (norm < 0.2) return '#FEF3C7'
    if (norm < 0.4) return '#FCD34D'
    if (norm < 0.6) return '#F59E0B'
    if (norm < 0.8) return '#D97706'
    return '#92400E'
  }

  const cellW = Math.max(100 / years.length, 3)

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <div style={{ overflowX: 'auto', padding: '0.5rem 0' }}>
        {/* Year headers */}
        <div style={{ display: 'flex', paddingLeft: 100, marginBottom: 4 }}>
          {years.filter((_, i) => i % 3 === 0).map(y => (
            <span key={y} style={{ fontSize: '0.65rem', color: '#9CA3AF', width: `${cellW * 3}%`, textAlign: 'center' }}>{y}</span>
          ))}
        </div>
        {grid.map((row, ri) => (
          <div key={row.country} style={{
            display: 'flex', alignItems: 'center', marginBottom: 2,
            animation: `fadeSlideUp 0.3s ease ${ri * 0.04}s both`
          }}>
            <span style={{ width: 100, fontSize: '0.72rem', color: '#6B7280', textAlign: 'right', paddingRight: 8, flexShrink: 0 }}>
              {row.country}
            </span>
            <div style={{ display: 'flex', flex: 1, gap: 1 }}>
              {row.cells.map((cell, ci) => (
                <div key={ci} title={`${row.country} (${cell.year}): ${cell.value != null ? cell.value.toFixed(1) : 'N/A'}`}
                  style={{
                    flex: 1, height: 22, borderRadius: 2,
                    background: cell.value != null ? getColor(cell.norm) : '#F3F4F6',
                    transition: 'transform 0.15s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => e.target.style.transform = 'scaleY(1.4)'}
                  onMouseLeave={e => e.target.style.transform = 'scaleY(1)'}
                />
              ))}
            </div>
          </div>
        ))}
        {/* Color legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'center', marginTop: 12, fontSize: '0.7rem', color: '#9CA3AF' }}>
          <span>Low</span>
          {['#FEF3C7', '#FCD34D', '#F59E0B', '#D97706', '#92400E'].map(c => (
            <div key={c} style={{ width: 24, height: 10, borderRadius: 2, background: c }} />
          ))}
          <span>High</span>
        </div>
      </div>
    </div>
  )
}

/* ═══════ 10. ANIMATED HORIZONTAL BARS (before vs after) ═══════ */
export function BeforeAfterBars({ data, title, subtitle }) {
  // data: [{ name, before, after, color }]
  const maxVal = Math.max(...data.flatMap(d => [d.before, d.after]), 1)

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <div style={{ padding: '0.5rem 0' }}>
        {data.map((d, i) => (
          <div key={d.name} style={{
            marginBottom: '0.8rem',
            animation: `fadeSlideUp 0.4s var(--ease-out) ${i * 0.06}s both`
          }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#374151', marginBottom: 4 }}>{d.name}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
              <span style={{ fontSize: '0.65rem', color: '#9CA3AF', width: 34 }}>2000</span>
              <div style={{ flex: 1, height: 8, background: '#F3F4F6', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 4, background: `${d.color}66`,
                  width: `${(d.before / maxVal) * 100}%`, transition: 'width 1s ease'
                }} />
              </div>
              <span style={{ fontSize: '0.72rem', fontWeight: 500, color: '#6B7280', minWidth: 38 }}>{fmtVal(d.before)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.65rem', color: d.color, fontWeight: 600, width: 34 }}>2024</span>
              <div style={{ flex: 1, height: 8, background: '#F3F4F6', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 4, background: d.color,
                  width: `${(d.after / maxVal) * 100}%`, transition: 'width 1.5s cubic-bezier(0.16, 1, 0.3, 1)'
                }} />
              </div>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: d.color, minWidth: 38 }}>{fmtVal(d.after)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ═══════ 11. BUBBLE CHART ═══════ */
export function BubbleScatter({ data, xKey, yKey, sizeKey, countries, colorMap, title, subtitle, xLabel, yLabel, height = 400 }) {
  return (
    <div className="chart-container full-width">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <ResponsiveContainer width="100%" height={height}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
          <XAxis type="number" dataKey="x" name={xLabel} tick={axisStyle} tickLine={false} axisLine={false}
            label={{ value: xLabel, position: 'insideBottom', offset: -10, style: { ...axisStyle, fontSize: 12 } }} />
          <YAxis type="number" dataKey="y" name={yLabel} tick={axisStyle} tickLine={false} axisLine={false}
            width={60} tickFormatter={fmtVal}
            label={{ value: yLabel, angle: -90, position: 'insideLeft', offset: 10, style: { ...axisStyle, fontSize: 12 } }} />
          <Tooltip content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const d = payload[0]?.payload
            return (
              <div className="custom-tooltip">
                <div className="tooltip-title">{d?.country} ({d?.year})</div>
                <div className="tooltip-row"><span className="tooltip-label">{xLabel}</span><span className="tooltip-value">{fmtVal(d?.x)}</span></div>
                <div className="tooltip-row"><span className="tooltip-label">{yLabel}</span><span className="tooltip-value">{fmtVal(d?.y)}</span></div>
              </div>
            )
          }} />
          {countries.map(c => {
            const pts = data.filter(d => d.country === c && d[xKey] != null && d[yKey] != null)
              .map(d => ({ x: d[xKey], y: d[yKey], z: d[sizeKey] || 10, country: d.country, year: d.year }))
            return <Scatter key={c} name={c} data={pts} fill={colorMap[c]} fillOpacity={0.55}>
              {pts.map((_, idx) => <Cell key={idx} r={Math.max(3, Math.min(12, (pts[idx]?.z || 5) / 1000))} />)}
            </Scatter>
          })}
        </ScatterChart>
      </ResponsiveContainer>
      <ChartLegend countries={countries} colorMap={colorMap} />
    </div>
  )
}

/* ═══════ 12. GAPMINDER (animated scatter + year slider) ═══════ */
export function GapminderChart({ data, xKey, yKey, countries, colorMap, title, subtitle, xLabel, yLabel, height = 420 }) {
  const years = useMemo(() => [...new Set(data.map(d => d.year))].sort(), [data])
  const [selectedYear, setSelectedYear] = useState(years[years.length - 1])
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      setSelectedYear(prev => {
        const idx = years.indexOf(prev)
        if (idx >= years.length - 1) { setIsPlaying(false); return prev }
        return years[idx + 1]
      })
    }, 400)
    return () => clearInterval(interval)
  }, [isPlaying, years])

  const yearData = data.filter(d => d.year === selectedYear)

  return (
    <div className="chart-container full-width">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.8rem', padding: '0 0.5rem' }}>
        <button onClick={() => { setIsPlaying(!isPlaying); if (!isPlaying && selectedYear === years[years.length - 1]) setSelectedYear(years[0]) }}
          style={{
            background: isPlaying ? '#EF476F' : '#4361EE', color: '#fff', border: 'none',
            borderRadius: 8, padding: '0.4rem 1rem', fontSize: '0.82rem', fontWeight: 600,
            cursor: 'pointer', fontFamily: 'Inter', transition: 'background 0.2s'
          }}>
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <input type="range" min={years[0]} max={years[years.length - 1]} value={selectedYear}
          onChange={e => { setSelectedYear(+e.target.value); setIsPlaying(false) }}
          className="year-slider" style={{ flex: 1 }} />
        <span style={{ fontFamily: 'Outfit', fontSize: '1.8rem', fontWeight: 800, color: '#4361EE', minWidth: 55 }}>
          {selectedYear}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={height}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
          <XAxis type="number" dataKey="x" tick={axisStyle} tickLine={false} axisLine={false}
            label={{ value: xLabel, position: 'insideBottom', offset: -10, style: { ...axisStyle, fontSize: 12 } }} />
          <YAxis type="number" dataKey="y" tick={axisStyle} tickLine={false} axisLine={false}
            width={65} tickFormatter={fmtVal}
            label={{ value: yLabel, angle: -90, position: 'insideLeft', offset: 10, style: { ...axisStyle, fontSize: 12 } }} />
          <Tooltip content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const d = payload[0]?.payload
            return (
              <div className="custom-tooltip">
                <div className="tooltip-title">{d?.label}</div>
                <div className="tooltip-row"><span className="tooltip-label">{xLabel}</span><span className="tooltip-value">{fmtVal(d?.x)}</span></div>
                <div className="tooltip-row"><span className="tooltip-label">{yLabel}</span><span className="tooltip-value">{fmtVal(d?.y)}</span></div>
              </div>
            )
          }} />
          {countries.map(c => {
            const row = yearData.find(d => d.country === c)
            if (!row || row[xKey] == null || row[yKey] == null) return null
            return <Scatter key={c} name={c} data={[{ x: row[xKey], y: row[yKey], label: c }]}
              fill={colorMap[c]} fillOpacity={0.8}>
              <Cell r={10} />
            </Scatter>
          })}
        </ScatterChart>
      </ResponsiveContainer>
      <ChartLegend countries={countries} colorMap={colorMap} />
    </div>
  )
}

/* ═══════ 13. SLOPE CHART ═══════ */
export function SlopeChart({ data, title, subtitle, unit }) {
  // data: [{ name, start, end, color }]
  const maxVal = Math.max(...data.flatMap(d => [d.start, d.end]), 1)
  const h = 280

  return (
    <div className="chart-container">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <svg viewBox={`0 0 400 ${h + 40}`} style={{ width: '100%' }}>
        {/* Axis labels */}
        <text x="80" y={h + 30} textAnchor="middle" fontSize="12" fill="#9CA3AF" fontFamily="Inter">2000</text>
        <text x="320" y={h + 30} textAnchor="middle" fontSize="12" fill="#9CA3AF" fontFamily="Inter">2024</text>
        {/* Lines */}
        <line x1="80" y1="10" x2="80" y2={h} stroke="rgba(0,0,0,0.06)" />
        <line x1="320" y1="10" x2="320" y2={h} stroke="rgba(0,0,0,0.06)" />
        {data.map((d, i) => {
          const y1 = h - (d.start / maxVal) * (h - 20)
          const y2 = h - (d.end / maxVal) * (h - 20)
          return (
            <g key={d.name}>
              <line x1="80" y1={y1} x2="320" y2={y2} stroke={d.color} strokeWidth="2.5" opacity="0.7"
                style={{ animation: `fadeSlideUp 0.5s ease ${i * 0.08}s both` }} />
              <circle cx="80" cy={y1} r="5" fill={d.color} stroke="#fff" strokeWidth="2" />
              <circle cx="320" cy={y2} r="5" fill={d.color} stroke="#fff" strokeWidth="2" />
              <text x="74" y={y1 + 4} textAnchor="end" fontSize="9" fill={d.color} fontWeight="600">{fmtVal(d.start)}</text>
              <text x="326" y={y2 + 4} textAnchor="start" fontSize="9" fill={d.color} fontWeight="600">{fmtVal(d.end)}</text>
              <text x="390" y={y2 + 4} textAnchor="end" fontSize="8" fill="#9CA3AF">{d.name}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ═══════ 14. PREDICTION CHART ═══════ */
export function PredictionChart({ historicalData, predictions, title, subtitle, unit, height = 380 }) {
  // historicalData: [{ year, value }], predictions: [{ year, value, lower, upper }]
  const combined = [
    ...historicalData.map(d => ({ year: d.year, actual: d.value, predicted: null, lower: null, upper: null })),
    { year: historicalData[historicalData.length - 1]?.year, actual: historicalData[historicalData.length - 1]?.value,
      predicted: historicalData[historicalData.length - 1]?.value, lower: null, upper: null },
    ...predictions.map(d => ({ year: d.year, actual: null, predicted: d.value, lower: d.lower, upper: d.upper }))
  ]

  return (
    <div className="chart-container full-width">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={combined} margin={{ top: 10, right: 30, bottom: 5, left: 10 }}>
          <defs>
            <linearGradient id="confBand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4361EE" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#4361EE" stopOpacity={0.03} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
          <XAxis dataKey="year" tick={axisStyle} tickLine={false} axisLine={false} />
          <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={60} tickFormatter={fmtVal} />
          <Tooltip content={<CustomTooltip unit={unit} />} />
          <ReferenceLine x={historicalData[historicalData.length - 1]?.year} stroke="#9CA3AF" strokeDasharray="4 4" label="" />
          <Area type="monotone" dataKey="upper" stroke="none" fill="url(#confBand)" name="Upper Bound" />
          <Area type="monotone" dataKey="lower" stroke="none" fill="transparent" name="Lower Bound" />
          <Line type="monotone" dataKey="actual" stroke="#4361EE" strokeWidth={2.5} dot={{ r: 3 }} name="Historical" connectNulls={false} />
          <Line type="monotone" dataKey="predicted" stroke="#F72585" strokeWidth={2.5} strokeDasharray="8 4"
            dot={{ r: 4, fill: '#F72585', stroke: '#fff', strokeWidth: 2 }} name="Predicted" connectNulls={false} />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="chart-legend">
        <div className="legend-item"><span className="legend-dot" style={{ background: '#4361EE' }} /> Historical</div>
        <div className="legend-item"><span className="legend-dot" style={{ background: '#F72585' }} /> Predicted</div>
        <div className="legend-item"><span style={{ width: 20, height: 8, background: 'rgba(67,97,238,0.12)', borderRadius: 2, flexShrink: 0 }} /> 95% Confidence</div>
      </div>
    </div>
  )
}

/* ═══════ UI COMPONENTS ═══════ */
export function StoryNarrative({ context, conflict, insight }) {
  return (
    <div className="story-narrative">
      <div className="narrative-card context">
        <div className="narrative-tag">📖 Context</div>
        <p>{context}</p>
      </div>
      <div className="narrative-card conflict">
        <div className="narrative-tag">⚡ Conflict</div>
        <p>{conflict}</p>
      </div>
      <div className="narrative-card insight">
        <div className="narrative-tag">💡 Insight</div>
        <p>{insight}</p>
      </div>
    </div>
  )
}

export function InsightBox({ children }) {
  return (
    <div className="insight-box">
      <span className="insight-icon">📊</span>
      <div>{children}</div>
    </div>
  )
}

export function MetricCard({ icon, value, label, change, color, delay = 0 }) {
  const [displayed, setDisplayed] = useState(0)
  const numericValue = parseFloat(String(value).replace(/[^0-9.]/g, ''))

  useEffect(() => {
    if (isNaN(numericValue)) return
    let start = 0
    const duration = 1200
    const startTime = Date.now()
    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplayed(Math.round(eased * numericValue * 10) / 10)
      if (progress < 1) requestAnimationFrame(animate)
    }
    const timer = setTimeout(animate, delay * 1000 + 200)
    return () => clearTimeout(timer)
  }, [numericValue, delay])

  const displayVal = isNaN(numericValue) ? value : String(value).replace(String(numericValue), fmtVal(displayed))

  return (
    <div className="metric-card" style={{ animationDelay: `${delay}s` }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: color || 'var(--color-primary)', borderRadius: '12px 12px 0 0' }} />
      <div className="metric-icon">{icon}</div>
      <div className="metric-value" style={{ color: color || 'var(--text-primary)' }}>{displayVal}</div>
      <div className="metric-label">{label}</div>
      {change != null && (
        <div className={`metric-change ${change > 0 ? 'positive' : 'negative'}`}>
          {change > 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}%
        </div>
      )}
    </div>
  )
}

/* ═══════ CORRELATION SCATTER ═══════ */
export function CorrelationScatter({ data, xKey, yKey, countries, colorMap, title, subtitle, xLabel, yLabel, height = 400 }) {
  return (
    <div className="chart-container full-width">
      {title && <div className="chart-title">{title}</div>}
      {subtitle && <div className="chart-subtitle">{subtitle}</div>}
      <ResponsiveContainer width="100%" height={height}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
          <XAxis type="number" dataKey="x" name={xLabel} tick={axisStyle} tickLine={false} axisLine={false}
            label={{ value: xLabel, position: 'insideBottom', offset: -10, style: { ...axisStyle, fontSize: 12 } }} />
          <YAxis type="number" dataKey="y" name={yLabel} tick={axisStyle} tickLine={false} axisLine={false}
            width={65} tickFormatter={fmtVal}
            label={{ value: yLabel, angle: -90, position: 'insideLeft', offset: 10, style: { ...axisStyle, fontSize: 12 } }} />
          <Tooltip content={({ active, payload }) => {
            if (!active || !payload?.length) return null
            const d = payload[0]?.payload
            return (
              <div className="custom-tooltip">
                <div className="tooltip-title">{d?.country} ({d?.year})</div>
                <div className="tooltip-row"><span className="tooltip-label">{xLabel}</span><span className="tooltip-value">{fmtVal(d?.x)}</span></div>
                <div className="tooltip-row"><span className="tooltip-label">{yLabel}</span><span className="tooltip-value">{fmtVal(d?.y)}</span></div>
              </div>
            )
          }} />
          {countries.map(c => {
            const pts = data.filter(d => d.country === c && d[xKey] != null && d[yKey] != null)
              .map(d => ({ x: d[xKey], y: d[yKey], country: d.country, year: d.year }))
            return <Scatter key={c} name={c} data={pts} fill={colorMap[c]} fillOpacity={0.55} r={4} />
          })}
        </ScatterChart>
      </ResponsiveContainer>
      <ChartLegend countries={countries} colorMap={colorMap} />
    </div>
  )
}
