import { useState, useMemo } from 'react'
import {
  MultiLineChart, MultiAreaChart, StackedAreaChart,
  CountryRadar, GaugeGrid, BumpChart, LollipopChart,
  DumbbellChart, HeatmapChart, BeforeAfterBars,
  BubbleScatter, GapminderChart, SlopeChart,
  CorrelationScatter,
  StoryNarrative, InsightBox, MetricCard
} from '../components/Charts'

/* ─── Helpers ─── */
function corr(data, xK, yK) {
  const p = data.filter(d => d[xK] != null && d[yK] != null)
  if (p.length < 3) return 0
  const n = p.length
  const sx = p.reduce((s, d) => s + d[xK], 0), sy = p.reduce((s, d) => s + d[yK], 0)
  const sxy = p.reduce((s, d) => s + d[xK] * d[yK], 0)
  const sx2 = p.reduce((s, d) => s + d[xK] ** 2, 0), sy2 = p.reduce((s, d) => s + d[yK] ** 2, 0)
  const den = Math.sqrt((n * sx2 - sx ** 2) * (n * sy2 - sy ** 2))
  return den === 0 ? 0 : (n * sxy - sx * sy) / den
}

function getLatest(data, countries, ind) {
  return countries.map(c => {
    const rows = data.filter(d => d.country === c).sort((a, b) => b.year - a.year)
    return { name: c, value: rows[0]?.[ind] ?? 0 }
  })
}

function getBeforeAfter(data, countries, ind, colorMap) {
  return countries.map(c => {
    const rows = data.filter(d => d.country === c).sort((a, b) => a.year - b.year)
    return {
      name: c,
      before: rows[0]?.[ind] ?? 0,
      after: rows[rows.length - 1]?.[ind] ?? 0,
      color: colorMap[c]
    }
  })
}

/* ═══════════════════════════════════════════ */
/* STORY CONFIGURATIONS (each is UNIQUE!)     */
/* ═══════════════════════════════════════════ */
const STORIES = {
  /* ─── INFRASTRUCTURE ─── */
  infrastructure: {
    pageTitle: 'The Hardware of Growth',
    pageIcon: '🏗️',
    pageSubtitle: 'You cannot build a modern economy in the dark. Infrastructure is step one.',
    narrative: {
      context: "Roads, electricity, and logistics are the foundation — factories need power, hospitals need supply chains, schools need light. Without basic infrastructure, development is impossible.",
      conflict: "In parts of sub-Saharan Africa, less than 50% of the population has access to electricity. Developed nations take 24/7 power for granted. Can countries leapfrog these infrastructure gaps?",
      insight: "No nation escapes low-income status without first achieving near-universal electricity. The correlation between electricity access and GDP is one of the strongest \"gatekeeper\" patterns in development data."
    },
    charts: (data, countries, colorMap) => {
      const r = corr(data, 'electricity_access', 'gdp_per_capita')
      return (
        <>
          {/* GAUGE: electricity access as speedometers */}
          <GaugeGrid data={data} indicator="electricity_access" countries={countries}
            colorMap={colorMap} title="⚡ Electricity Access — How Electrified Is Each Nation?"
            subtitle="Latest available year — gauge shows % of population with access" />

          {/* BEFORE vs AFTER: dramatic comparison */}
          <div className="chart-grid">
            <BeforeAfterBars
              data={getBeforeAfter(data, countries, 'electricity_access', colorMap)}
              title="🔌 Electricity Access: 2000 vs 2024"
              subtitle="How far has each country come in electrification?" />
            <BeforeAfterBars
              data={getBeforeAfter(data, countries, 'clean_fuel_access', colorMap)}
              title="🍳 Clean Cooking Fuels: 2000 vs 2024"
              subtitle="From wood fires to modern cooking — the transition" />
          </div>

          {/* BUMP CHART: logistics ranking over time */}
          <BumpChart data={data} indicator="logistics_index" countries={countries}
            colorMap={colorMap} title="📦 Logistics Performance — Country Rankings Over Time"
            subtitle="Who leads the supply chain game? Watch how rankings shift across the years" />

          {/* SCATTER: the money shot */}
          <CorrelationScatter data={data} xKey="electricity_access" yKey="gdp_per_capita"
            countries={countries} colorMap={colorMap}
            title="💡 The Gatekeeper Effect: Infrastructure → Wealth"
            subtitle="Each dot = one country-year. The pattern is unmistakable."
            xLabel="Electricity Access (%)" yLabel="GDP per Capita (US$)" />
          <InsightBox>
            <strong>Correlation r = {r.toFixed(3)}</strong> — {Math.abs(r) > 0.7 ? 'Strong' : 'Moderate'} positive
            relationship. Nations in the dark cannot grow. Infrastructure is the non-negotiable prerequisite.
          </InsightBox>
        </>
      )
    }
  },

  /* ─── STRUCTURAL CHANGE ─── */
  structural: {
    pageTitle: 'Farm to Factory',
    pageIcon: '🏭',
    pageSubtitle: 'Every developed nation underwent the same metamorphosis — agriculture → industry → services.',
    narrative: {
      context: "Development follows a predictable arc: Agriculture shrinks, industry rises and plateaus, services dominate. This structural shift is one of the most reliable signals of economic progress.",
      conflict: "Some economies are stuck — still reliant on agriculture and natural resources. Others leapfrogged to services without building industry. The \"Resource Curse\" traps nations that depend on oil and mining.",
      insight: "Urbanization tracks the agriculture-to-services shift perfectly. As people move to cities, the economy transforms. Countries with higher services share consistently have higher income."
    },
    charts: (data, countries, colorMap) => {
      // Pick 4 interesting countries for small multiples
      const smCountries = countries.slice(0, 4)

      // Slope chart data for agriculture decline
      const slopeData = countries.map(c => {
        const rows = data.filter(d => d.country === c).sort((a, b) => a.year - b.year)
        return { name: c, start: rows[0]?.agriculture_pct ?? 0, end: rows[rows.length - 1]?.agriculture_pct ?? 0, color: colorMap[c] }
      })

      return (
        <>
          {/* SMALL MULTIPLES: stacked area for 4 countries */}
          <h3 className="section-title">🏗️ Economic Structure — Small Multiples</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
            Watch how each economy transforms differently. Agriculture (green) shrinks as Services (blue) grows.
          </p>
          <div className="chart-grid">
            {smCountries.map(c => {
              const countryData = data.filter(d => d.country === c)
                .sort((a, b) => a.year - b.year)
                .map(d => ({ year: d.year, Agriculture: d.agriculture_pct, Industry: d.industry_pct, Services: d.services_pct }))
              return (
                <StackedAreaChart key={c} data={countryData}
                  indicators={['Agriculture', 'Industry', 'Services']}
                  labels={['Agriculture', 'Industry', 'Services']}
                  colors={['#06D6A0', '#F77F00', '#4361EE']}
                  title={c} subtitle="Agriculture → Industry → Services (%)" height={260} />
              )
            })}
          </div>

          {/* SLOPE CHART: agriculture decline 2000 → 2024 */}
          <SlopeChart data={slopeData} title="🌾 Agriculture's Decline: 2000 → 2024"
            subtitle="Every line sloping downward = a country modernizing its economy" unit="%" />

          {/* AREA: urbanization wave */}
          <MultiAreaChart data={data} indicator="urban_pop" countries={countries}
            colorMap={colorMap} title="🏙️ The Urbanization Wave"
            subtitle="% of population in cities — urbanization drives economic transformation" unit="%" />
        </>
      )
    }
  },

  /* ─── EDUCATION ─── */
  education: {
    pageTitle: 'The Software Upgrade',
    pageIcon: '📚',
    pageSubtitle: 'If infrastructure is the hardware, education is the software. Human capital compounds.',
    narrative: {
      context: "Countries need skilled workers to run factories, hospitals, and tech companies. Human capital is the most important long-term investment — it compounds over decades like interest.",
      conflict: "Spending more on education doesn't always mean better outcomes. Some countries spend heavily but see low enrollment. Others achieve high literacy with modest budgets. Money ≠ results.",
      insight: "Tertiary enrollment correlates more strongly with GDP than raw education spending. It's not about how much you spend — it's about getting people into universities to create the skilled workforce economies need."
    },
    charts: (data, countries, colorMap) => {
      const r = corr(data, 'tertiary_enrollment', 'gdp_per_capita')
      const latestLiteracy = getLatest(data, countries, 'literacy_rate').map(d => ({ ...d, color: colorMap[d.name] }))
      const latestTertiary = getLatest(data, countries, 'tertiary_enrollment').map(d => ({ ...d, color: colorMap[d.name] }))

      return (
        <>
          {/* LOLLIPOP: literacy rates — elegant horizontal display */}
          <LollipopChart data={latestLiteracy} title="📖 Adult Literacy Rates — Latest Year"
            subtitle="Horizontal bar with dot endpoint — see who leads in basic literacy" unit="%" />

          {/* LOLLIPOP: tertiary enrollment */}
          <LollipopChart data={latestTertiary} title="🎓 Tertiary Education Enrollment"
            subtitle="% gross enrollment in higher education — the ticket to the knowledge economy" unit="%" />

          {/* BUBBLE: spending vs enrollment vs GDP */}
          <BubbleScatter data={data} xKey="edu_spending" yKey="tertiary_enrollment" sizeKey="gdp_per_capita"
            countries={countries} colorMap={colorMap}
            title="💰 Does Spending = Results?"
            subtitle="Education spending (x) vs enrollment (y) — bigger bubbles = richer countries"
            xLabel="Education Spending (% GDP)" yLabel="Tertiary Enrollment (%)" />

          {/* BEFORE/AFTER: enrollment growth */}
          <BeforeAfterBars data={getBeforeAfter(data, countries, 'tertiary_enrollment', colorMap)}
            title="🚀 Tertiary Enrollment: 2000 vs 2024"
            subtitle="The massive expansion of higher education globally" />
          <InsightBox>
            <strong>Correlation r = {r.toFixed(3)}</strong> — Tertiary enrollment powerfully predicts wealth.
            Countries that invest in universities see compounding returns over decades. Education is the software that runs on the hardware of infrastructure.
          </InsightBox>
        </>
      )
    }
  },

  /* ─── GENDER & INCLUSION ─── */
  gender: {
    pageTitle: 'The Hidden Engine',
    pageIcon: '⚖️',
    pageSubtitle: "You can't win the economic race with half your team on the bench.",
    narrative: {
      context: "Women make up half of every population, but many countries lock them out of the formal economy. Excluding half your people means running on one engine instead of two.",
      conflict: "Financial inclusion gaps persist across the developing world. Female labor participation varies wildly — from 70%+ in Nordic countries to under 20% in parts of the Middle East.",
      insight: "The Gender Multiplier is real. Countries with higher female participation and better financial inclusion for women have higher GDP. Gender equality isn't just moral — it's mathematical."
    },
    charts: (data, countries, colorMap) => {
      const dumbData = countries.map(c => {
        const rows = data.filter(d => d.country === c)
        const avgF = rows.reduce((s, d) => s + (d.female_account || 0), 0) / (rows.length || 1)
        const avgM = rows.reduce((s, d) => s + (d.male_account || 0), 0) / (rows.length || 1)
        return { name: c, female: Math.round(avgF * 10) / 10, male: Math.round(avgM * 10) / 10 }
      })

      return (
        <>
          {/* DUMBBELL: male vs female (THE perfect chart for this story) */}
          <DumbbellChart data={dumbData}
            title="🏦 Financial Inclusion Gap: Male vs Female"
            subtitle="Each line connects male (blue) and female (pink) dots — the gap is the problem" />

          {/* LINE: female labor participation */}
          <div className="chart-grid">
            <MultiLineChart data={data} indicator="female_labor" countries={countries}
              colorMap={colorMap} title="👩‍💼 Female Labor Force Participation"
              subtitle="% of working-age women participating in the economy" unit="%" />
            <MultiLineChart data={data} indicator="adolescent_fertility" countries={countries}
              colorMap={colorMap} title="👶 Adolescent Fertility Rate"
              subtitle="Births per 1,000 women aged 15-19 — lower = better outcomes" />
          </div>

          {/* SCATTER: gender multiplier */}
          <CorrelationScatter data={data} xKey="female_labor" yKey="gdp_per_capita"
            countries={countries} colorMap={colorMap}
            title="💪 The Gender Multiplier"
            subtitle="When women participate in the economy, everyone benefits"
            xLabel="Female Labor Participation (%)" yLabel="GDP per Capita (US$)" />
          <InsightBox>
            <strong>The math is clear:</strong> Countries that financially exclude women put a massive
            brake on their own economic engine. The dumbbell chart above shows the gap — closing it isn't charity, it's growth strategy.
          </InsightBox>
        </>
      )
    }
  },

  /* ─── TECHNOLOGY ─── */
  technology: {
    pageTitle: 'The Digital Leapfrog',
    pageIcon: '💻',
    pageSubtitle: 'The internet rewrote the rules of development. Technology is the ultimate ceiling-breaker.',
    narrative: {
      context: "Mobile phones brought banking to the unbanked. The internet brought global markets to remote villages. In two decades, technology became the most powerful force for transformation.",
      conflict: "The digital divide is real. Developed nations hit ~100% internet penetration while many developing countries hover below 30%. This gap compounds every other inequality.",
      insight: "Mobile subscriptions exploded globally — many countries have more SIM cards than people. R&D spending is the ultimate catalyst: once connectivity crosses a threshold, exports shift to high-value tech goods."
    },
    charts: (data, countries, colorMap) => {
      const r = corr(data, 'internet_users', 'gdp_per_capita')
      return (
        <>
          {/* HEATMAP: internet adoption by country × year (THE signature viz) */}
          <HeatmapChart data={data} indicator="internet_users" countries={countries}
            title="🌐 Internet Adoption Heatmap"
            subtitle="Hover over cells to see exact values. Dark = high adoption. Watch the wave spread from left to right." />

          {/* AREA: the S-curve of internet adoption */}
          <MultiAreaChart data={data} indicator="internet_users" countries={countries}
            colorMap={colorMap} title="📱 The S-Curve of Connectivity"
            subtitle="Internet adoption follows a predictable S-curve — developing nations are catching up fast" unit="%" />

          {/* Before/After: mobile subscriptions explosion */}
          <div className="chart-grid">
            <BeforeAfterBars data={getBeforeAfter(data, countries, 'mobile_subs', colorMap)}
              title="📲 Mobile Subscriptions: 2000 vs 2024"
              subtitle="Many countries now have MORE mobile connections than people" />
            <BeforeAfterBars data={getBeforeAfter(data, countries, 'broadband_subs', colorMap)}
              title="🔗 Broadband: 2000 vs 2024"
              subtitle="Fixed broadband — the backbone of the digital economy" />
          </div>

          {/* LINE: R&D spending */}
          <MultiLineChart data={data} indicator="rd_spending" countries={countries}
            colorMap={colorMap} title="🔬 R&D Expenditure"
            subtitle="% of GDP invested in research and development — the innovation engine" unit="% GDP" />
          <InsightBox>
            <strong>Correlation r = {r.toFixed(3)}</strong> — Internet connectivity IS the
            development divide. The heatmap tells the whole story — watch the wave of connectivity
            spread from developed to developing nations.
          </InsightBox>
        </>
      )
    }
  },

  /* ─── HEALTH ─── */
  health: {
    pageTitle: 'Health is Wealth',
    pageIcon: '❤️',
    pageSubtitle: 'Healthy people build healthy economies. A sick workforce cannot sustain growth.',
    narrative: {
      context: "Where children survive, adults live long productive lives, and families aren't bankrupted by medical bills — that country has a massive economic advantage.",
      conflict: "Under-5 mortality remains heartbreakingly high in parts of Africa. Life expectancy gaps between rich and poor nations can be 20+ years. Health is the most visible face of inequality.",
      insight: "There's a distinct \"takeoff point\" around 65-70 years of life expectancy. Below that threshold, countries cannot retain the skilled labor needed for advanced industries. Above it, growth accelerates."
    },
    charts: (data, countries, colorMap) => {
      const r = corr(data, 'life_expectancy', 'gdp_per_capita')
      return (
        <>
          {/* GAPMINDER: the iconic animated scatter (THE chart for this story) */}
          <GapminderChart data={data} xKey="life_expectancy" yKey="gdp_per_capita"
            countries={countries} colorMap={colorMap}
            title="🎬 The Gapminder — Press Play to Watch Development Unfold"
            subtitle="Inspired by Hans Rosling. Each bubble is a country. Press Play and watch 25 years of progress animate."
            xLabel="Life Expectancy (years)" yLabel="GDP per Capita (US$)" />

          {/* BEFORE/AFTER: child mortality — the most dramatic improvement */}
          <BeforeAfterBars data={getBeforeAfter(data, countries, 'child_mortality', colorMap)}
            title="👶 Under-5 Mortality: 2000 vs 2024"
            subtitle="Fewer children dying = more human potential realized. Look at the dramatic drops." />

          {/* Lines: health spending & undernourishment */}
          <div className="chart-grid">
            <MultiLineChart data={data} indicator="health_spending" countries={countries}
              colorMap={colorMap} title="💊 Health Expenditure (% of GDP)"
              subtitle="How much of the economy goes to healthcare" unit="% GDP" />
            <MultiLineChart data={data} indicator="undernourishment" countries={countries}
              colorMap={colorMap} title="🍽️ Prevalence of Undernourishment"
              subtitle="% of population that is chronically hungry" unit="%" />
          </div>

          <InsightBox>
            <strong>Correlation r = {r.toFixed(3)}</strong> — This is one of the strongest correlations
            in the entire dataset. The Gapminder animation above makes it visceral — watch how countries
            climb along both axes simultaneously. Health IS wealth.
          </InsightBox>
        </>
      )
    }
  },

  /* ─── BUSINESS & TRADE ─── */
  business: {
    pageTitle: 'The Open Doors',
    pageIcon: '🌐',
    pageSubtitle: 'No country in history developed in isolation. Capital flows where friction is lowest.',
    narrative: {
      context: "Trade, foreign investment, and ease of doing business are the channels through which ideas, capital, and innovation flow. Openness is the oxygen of economic growth.",
      conflict: "Some countries opened markets and thrived (Singapore). Others got overwhelmed. Red tape — like 30+ days to register a business — keeps entrepreneurs out of the formal economy.",
      insight: "Economies that reduced bureaucratic friction and embraced trade outperformed isolationist ones. Singapore is the proof: small nation, massive openness, extraordinary wealth."
    },
    charts: (data, countries, colorMap) => {
      // Radar: business environment comparison
      const latestYearData = data.filter(d => d.year === Math.max(...data.map(x => x.year)))

      return (
        <>
          {/* RADAR: business environment comparison (PERFECT for multi-indicator comparison) */}
          <CountryRadar data={latestYearData}
            indicators={['trade_pct', 'fdi_inflows', 'tax_revenue', 'biz_start_days']}
            labels={['Trade Openness', 'FDI Inflows', 'Tax Revenue', 'Ease of Starting']}
            countries={countries} colorMap={colorMap}
            title="🕸️ Business Environment Radar — Who is Most Open?"
            subtitle="Normalized 0-100 scale across 4 metrics. Bigger area = more business-friendly." />

          {/* LOLLIPOP: days to start a business */}
          <LollipopChart
            data={getLatest(data, countries, 'biz_start_days').map(d => ({
              ...d, color: colorMap[d.name]
            }))}
            title="⏱️ Days to Start a Business"
            subtitle="Bureaucratic friction visualized. Fewer days = more startups." unit=" days" />

          {/* LINE: trade openness over time */}
          <MultiLineChart data={data} indicator="trade_pct" countries={countries}
            colorMap={colorMap} title="🌍 Trade Openness Over Time"
            subtitle="Trade (exports + imports) as % of GDP — Singapore leads by a massive margin" unit="% GDP" />

          {/* AREA: FDI flows */}
          <MultiAreaChart data={data} indicator="fdi_inflows" countries={countries}
            colorMap={colorMap} title="💰 Foreign Direct Investment Flows"
            subtitle="Net FDI inflows as % of GDP — where global capital chooses to go" unit="% GDP" />
          <InsightBox>
            <strong>The radar chart tells it all:</strong> Singapore's massive web of openness vs Nigeria's
            constrained business environment. Capital doesn't care about politics — it flows where
            friction is lowest.
          </InsightBox>
        </>
      )
    }
  },
}

/* ═══════════════════════════════════════════ */
/* MAIN COMPONENT                             */
/* ═══════════════════════════════════════════ */
export default function StoryPage({ storyId, data, filteredData, selectedCountries, colorMap, yearRange }) {
  const config = STORIES[storyId]
  if (!config) return <div>Story not found.</div>

  const latestYear = Math.max(...data.metadata.years)
  const storyIndicators = data.metadata.stories[storyId]?.indicators || []
  const primary = storyIndicators[0]

  const metricsData = selectedCountries.slice(0, 4).map(c => {
    const latest = filteredData.find(d => d.country === c && d.year === latestYear)
    const earliest = filteredData.find(d => d.country === c && d.year === yearRange[0])
    const lv = latest?.[primary], ev = earliest?.[primary]
    return { country: c, value: lv, change: ev && lv ? ((lv - ev) / ev) * 100 : null }
  })

  return (
    <div>
      <div className="page-header">
        <h1>
          <span style={{ marginRight: '0.5rem' }}>{config.pageIcon}</span>
          <span className="gradient-text">{config.pageTitle}</span>
        </h1>
        <p className="subtitle">{config.pageSubtitle}</p>
      </div>

      <StoryNarrative {...config.narrative} />

      {primary && (
        <div className="metrics-row stagger">
          {metricsData.map((m, i) => (
            <MetricCard key={m.country} icon={data.metadata.stories[storyId]?.icon || '📊'}
              value={m.value != null ? (m.value > 1000 ? `${(m.value / 1000).toFixed(1)}K` : m.value.toFixed(1)) : 'N/A'}
              label={`${m.country} (${latestYear})`} change={m.change} color={colorMap[m.country]} delay={i * 0.05} />
          ))}
        </div>
      )}

      {config.charts(filteredData, selectedCountries, colorMap)}
    </div>
  )
}
