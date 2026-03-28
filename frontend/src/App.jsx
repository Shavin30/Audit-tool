import { useMemo, useState } from 'react'
import Section from './components/Section'
import UrlForm from './components/UrlForm'
import MetricGrid from './components/MetricGrid'
import InsightsGrid from './components/InsightsGrid'
import Recommendations from './components/Recommendations'
import { auditUrl } from './lib/api'
import './App.css'

const formatNumber = (value) => (typeof value === 'number' ? value.toLocaleString() : value)

const toNumber = (value) => {
  if (typeof value === 'number') return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    return Number.isNaN(parsed) ? null : parsed
  }
  return null
}

const normalizeResponse = (response) => {
  if (!response) return {}

  const base = response.data || response.result || response

  if (base.factualMetrics) {
    const fm = base.factualMetrics
    const percentMissingAlt = toNumber(fm.images?.percentMissingAlt)
    const imageTotal = fm.images?.total ?? null

    return {
      url: base.url || base.pageUrl || '',
      fetchedAt: base.fetchedAt || base.timestamp || base.createdAt || null,
      meta: fm.meta || {},
      metrics: {
        wordCount: fm.wordCount ?? null,
        headingCounts: {
          h1: fm.headings?.h1 ?? 0,
          h2: fm.headings?.h2 ?? 0,
          h3: fm.headings?.h3 ?? 0,
        },
        ctaCount: fm.ctaCount ?? 0,
        internalLinks: fm.links?.internal ?? 0,
        externalLinks: fm.links?.external ?? 0,
        imageCount: imageTotal ?? 0,
        imagesMissingAlt: null,
        percentImagesMissingAlt: percentMissingAlt ?? 0,
      },
      insights: {
        seo_structure: base.aiAnalysis?.insights?.seo || '',
        messaging_clarity: base.aiAnalysis?.insights?.messaging || '',
        cta_usage: base.aiAnalysis?.insights?.cta || '',
        content_depth: base.aiAnalysis?.insights?.content || '',
        ux_structural: base.aiAnalysis?.insights?.ux || '',
      },
      recommendations: (base.aiAnalysis?.recommendations || []).map((item) => {
        if (typeof item === 'string') {
          return { title: item, reason: '', priority: 'medium' }
        }
        return item
      }),
      contentSample: base.contentSample || base.sample || null,
      error: base.error || response.error || null,
      raw: response,
    }
  }

  return {
    url: base.url || base.pageUrl || base.targetUrl || base.inputUrl || '',
    fetchedAt: base.fetchedAt || base.timestamp || base.createdAt || null,
    meta: base.meta || base.data?.meta || {},
    metrics: base.metrics || base.data?.metrics || base.analysis?.metrics || {},
    insights: base.insights || base.data?.insights || base.analysis?.insights || {},
    recommendations:
      base.recommendations || base.data?.recommendations || base.analysis?.recommendations || [],
    contentSample: base.contentSample || base.data?.contentSample || base.sample || null,
    error: base.error || response.error || null,
    raw: response,
  }
}

const buildCtaFallback = (metrics) => {
  if (!metrics) return 'No insight returned.'
  const ctaCount = metrics.ctaCount ?? 0
  const totalLinks = (metrics.internalLinks ?? 0) + (metrics.externalLinks ?? 0)
  return `CTA count is ${ctaCount} with ${totalLinks} total links. Consider prioritizing a small set of primary CTAs to reduce competition for attention.`
}

const buildContentFallback = (metrics) => {
  if (!metrics) return 'No insight returned.'
  const wordCount = metrics.wordCount ?? 0
  const h2Count = metrics.headingCounts?.h2 ?? 0
  return `Word count is ${wordCount} with ${h2Count} H2 sections. If this page targets multiple intents, add more depth around the core sections to improve clarity and SEO coverage.`
}

function App() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [data, setData] = useState(null)

  const handleSubmit = async () => {
    setError('')
    setLoading(true)
    try {
      const response = await auditUrl(url)
      setData(response)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const normalized = useMemo(() => normalizeResponse(data), [data])

  const metrics = useMemo(() => {
    if (!normalized.metrics || !normalized.meta) return []
    return [
      { label: 'Word count', value: formatNumber(normalized.metrics.wordCount) },
      {
        label: 'Headings (H1 / H2 / H3)',
        value: `${normalized.metrics.headingCounts?.h1 ?? 0} / ${normalized.metrics.headingCounts?.h2 ?? 0} / ${normalized.metrics.headingCounts?.h3 ?? 0}`,
      },
      { label: 'CTA count', value: normalized.metrics.ctaCount ?? 0 },
      { label: 'Internal links', value: normalized.metrics.internalLinks ?? 0 },
      { label: 'External links', value: normalized.metrics.externalLinks ?? 0 },
      { label: 'Images', value: normalized.metrics.imageCount ?? 0 },
      {
        label: 'Images missing alt',
        value: `${normalized.metrics.imagesMissingAlt ?? 0} (${normalized.metrics.percentImagesMissingAlt ?? 0}%)`,
      },
      {
        label: 'Meta title',
        value: normalized.meta.title || 'Not found',
        helper: normalized.meta.title ? null : 'Add a descriptive title tag.',
      },
      {
        label: 'Meta description',
        value: normalized.meta.description || 'Not found',
        helper: normalized.meta.description ? null : 'Add a meta description for SEO.',
      },
    ]
  }, [normalized])

  const insights = useMemo(() => {
    if (!normalized.insights) return []
    const ctaFallback = buildCtaFallback(normalized.metrics)
    const contentFallback = buildContentFallback(normalized.metrics)
    return [
      { title: 'SEO structure', body: normalized.insights.seo_structure || 'No insight returned.' },
      { title: 'Messaging clarity', body: normalized.insights.messaging_clarity || 'No insight returned.' },
      { title: 'CTA usage', body: normalized.insights.cta_usage || ctaFallback },
      { title: 'Content depth', body: normalized.insights.content_depth || contentFallback },
      { title: 'UX & structure', body: normalized.insights.ux_structural || 'No insight returned.' },
    ]
  }, [normalized])

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">EIGHT25MEDIA audit tool</p>
          <h1>Simple, dark-mode website audits.</h1>
          <p className="hero__copy">
            Drop a URL to extract SEO metrics, content signals, and action-ready recommendations.
          </p>
        </div>
        <UrlForm url={url} onChange={setUrl} onSubmit={handleSubmit} loading={loading} />
        {error && <div className="error-banner">{error}</div>}
        {!error && normalized.error && <div className="error-banner">{normalized.error}</div>}
      </header>

      <main>
        <Section title="Factual metrics" subtitle="Scraped signals from the page. Kept separate from AI insights.">
          {data ? <MetricGrid items={metrics} /> : <div className="empty-state">Run an audit to see metrics.</div>}
        </Section>

        <Section title="AI insights" subtitle="Structured analysis grounded in the extracted data.">
          {data ? <InsightsGrid insights={insights} /> : <div className="empty-state">AI insights will appear after the audit.</div>}
        </Section>

        <Section title="Prioritized recommendations" subtitle="3 - 5 targeted improvements tied to the metrics.">
          {data ? (
            <Recommendations items={normalized.recommendations || []} />
          ) : (
            <div className="empty-state">Recommendations show up after the audit.</div>
          )}
        </Section>

        {normalized.contentSample && (
          <Section title="Content sample" subtitle="What the AI saw from the page content.">
            <div className="content-sample">
              <div>
                <h3>Headings</h3>
                <ul>
                  {(normalized.contentSample.headings || []).map((heading, index) => (
                    <li key={`${heading}-${index}`}>{heading}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Paragraphs</h3>
                {(normalized.contentSample.paragraphs || []).map((paragraph, index) => (
                  <p key={`${paragraph}-${index}`}>{paragraph}</p>
                ))}
              </div>
            </div>
          </Section>
        )}
      </main>
    </div>
  )
}

export default App
