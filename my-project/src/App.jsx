import { useState, useCallback } from 'react'
import './index.css'
import { predictPrice } from './api'

/* ────────────────────────────────────────────────────────────
   Field config — label, key, placeholder, min, max, step, hint
──────────────────────────────────────────────────────────────*/
const FIELDS = [
  {
    key: 'MedInc',
    label: 'Median Income',
    placeholder: '3.5',
    min: 0.5,
    max: 15,
    step: 0.01,
    hint: 'In $10,000 units (e.g. 3.5 = $35,000)',
    icon: '💰',
  },
  {
    key: 'HouseAge',
    label: 'House Age',
    placeholder: '20',
    min: 1,
    max: 52,
    step: 1,
    hint: 'Median age of houses in the block (years)',
    icon: '🏗️',
  },
  {
    key: 'AveRooms',
    label: 'Avg. Rooms',
    placeholder: '5.5',
    min: 1,
    max: 50,
    step: 0.1,
    hint: 'Average number of rooms per household',
    icon: '🛋️',
  },
  {
    key: 'AveBedrms',
    label: 'Avg. Bedrooms',
    placeholder: '1.0',
    min: 0.5,
    max: 10,
    step: 0.1,
    hint: 'Average number of bedrooms per household',
    icon: '🛏️',
  },
  {
    key: 'Population',
    label: 'Population',
    placeholder: '1200',
    min: 1,
    max: 40000,
    step: 1,
    hint: 'Total population of the block group',
    icon: '👥',
  },
  {
    key: 'AveOccup',
    label: 'Avg. Occupancy',
    placeholder: '2.8',
    min: 1,
    max: 20,
    step: 0.1,
    hint: 'Average number of people per household',
    icon: '🏠',
  },
  {
    key: 'Latitude',
    label: 'Latitude',
    placeholder: '37.5',
    min: 32.5,
    max: 42.0,
    step: 0.01,
    hint: 'California latitude (32.5° – 42°)',
    icon: '🗺️',
  },
  {
    key: 'Longitude',
    label: 'Longitude',
    placeholder: '-120.0',
    min: -125,
    max: -114,
    step: 0.01,
    hint: 'California longitude (−125° – −114°)',
    icon: '📍',
  },
]

const INITIAL_VALUES = Object.fromEntries(FIELDS.map((f) => [f.key, '']))

/* ────────────────────────────────────────────────────────────
   Helpers
──────────────────────────────────────────────────────────────*/
function formatUSD(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount)
}

function getPriceCategory(priceUSD) {
  if (priceUSD < 150_000) return { label: 'Budget', color: '#22c55e', bg: 'rgba(34,197,94,0.1)' }
  if (priceUSD < 300_000) return { label: 'Mid-Range', color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' }
  if (priceUSD < 450_000) return { label: 'Premium', color: '#a855f7', bg: 'rgba(168,85,247,0.1)' }
  return { label: 'Luxury', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' }
}

/* ────────────────────────────────────────────────────────────
   Sub-components
──────────────────────────────────────────────────────────────*/
function InputField({ field, value, onChange, error }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={`field-${field.key}`}
        className="flex items-center gap-2 text-sm font-medium text-slate-300"
      >
        <span className="text-base leading-none">{field.icon}</span>
        {field.label}
      </label>
      <input
        id={`field-${field.key}`}
        type="number"
        inputMode="decimal"
        min={field.min}
        max={field.max}
        step={field.step}
        value={value}
        onChange={(e) => onChange(field.key, e.target.value)}
        placeholder={field.placeholder}
        className={`input-field w-full rounded-lg px-4 py-2.5 text-sm ${
          error ? 'border-red-500/60 focus:border-red-500' : ''
        }`}
      />
      {error ? (
        <p className="text-xs text-red-400">{error}</p>
      ) : (
        <p className="text-xs text-slate-500">{field.hint}</p>
      )}
    </div>
  )
}

function LoadingDots() {
  return (
    <span className="inline-flex gap-1 items-center">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="loader-dot w-1.5 h-1.5 rounded-full bg-white inline-block"
        />
      ))}
    </span>
  )
}

function ResultCard({ result }) {
  const category = getPriceCategory(result.predicted_price_usd)
  return (
    <div className="fade-in mt-8">
      <div
        className="glass-card shine-effect relative overflow-hidden rounded-2xl p-6 text-center"
        style={{ borderColor: `${category.color}30` }}
      >
        {/* Badge */}
        <span
          className="inline-block mb-4 rounded-full px-3 py-1 text-xs font-semibold tracking-wide uppercase"
          style={{ color: category.color, background: category.bg }}
        >
          {category.label}
        </span>

        <p className="text-slate-400 text-sm mb-2">Estimated House Value</p>

        <p
          className="text-4xl sm:text-5xl font-bold tracking-tight mb-1"
          style={{ color: category.color }}
        >
          {formatUSD(result.predicted_price_usd)}
        </p>

        <p className="text-slate-500 text-xs mt-2">
          Raw model output: {result.predicted_price.toFixed(4)} × $100,000
        </p>

        <div className="mt-5 pt-4 border-t border-slate-700/50 text-xs text-slate-500">
          Powered by Decision Tree Regressor · California Housing Dataset
        </div>
      </div>
    </div>
  )
}

/* ────────────────────────────────────────────────────────────
   Main App
──────────────────────────────────────────────────────────────*/
export default function App() {
  const [values, setValues]   = useState(INITIAL_VALUES)
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [result, setResult]   = useState(null)
  const [apiError, setApiError] = useState('')

  const handleChange = useCallback((key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
    setResult(null)
    setApiError('')
  }, [])

  const validate = () => {
    const newErrors = {}
    FIELDS.forEach((f) => {
      const raw = values[f.key]
      if (raw === '' || raw === null || raw === undefined) {
        newErrors[f.key] = 'Required'
        return
      }
      const num = parseFloat(raw)
      if (isNaN(num)) {
        newErrors[f.key] = 'Must be a number'
        return
      }
      if (num < f.min) newErrors[f.key] = `Min is ${f.min}`
      else if (num > f.max) newErrors[f.key] = `Max is ${f.max}`
    })
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setLoading(true)
    setApiError('')
    setResult(null)

    try {
      const payload = Object.fromEntries(
        FIELDS.map((f) => [f.key, parseFloat(values[f.key])])
      )
      const data = await predictPrice(payload)
      setResult(data)
    } catch (err) {
      setApiError(err.message || 'Failed to connect to the prediction API.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setValues(INITIAL_VALUES)
    setErrors({})
    setResult(null)
    setApiError('')
  }

  return (
    <div className="gradient-bg min-h-screen w-full px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-2xl">

        {/* ── Header ── */}
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 mb-5">
            <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7 text-indigo-400" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M2.25 12L11.204 3.045a1.125 1.125 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            House Price Predictor
          </h1>
          <p className="mt-2 text-slate-400 text-sm sm:text-base max-w-md mx-auto">
            Enter California block group statistics to estimate median house value using a trained Decision Tree model.
          </p>
        </header>

        {/* ── Form Card ── */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="glass-card rounded-2xl p-6 sm:p-8">

            {/* Grid of inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {FIELDS.map((field) => (
                <InputField
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  onChange={handleChange}
                  error={errors[field.key]}
                />
              ))}
            </div>

            {/* API error */}
            {apiError && (
              <div className="mt-5 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400 fade-in">
                <span className="font-medium">Error:</span> {apiError}
              </div>
            )}

            {/* Actions */}
            <div className="mt-7 flex gap-3">
              <button
                id="predict-btn"
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 rounded-xl px-6 py-3 text-sm font-semibold text-white"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <LoadingDots /> Predicting…
                  </span>
                ) : (
                  'Predict Price'
                )}
              </button>

              <button
                id="reset-btn"
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        </form>

        {/* ── Result ── */}
        {result && <ResultCard result={result} />}

        {/* ── Footer ── */}
        <footer className="mt-10 text-center text-xs text-slate-600">
          <p>California Housing Dataset · Scikit-learn · FastAPI · React + Vite</p>
          <p className="mt-1">
            Built by{' '}
            <a
              href="https://github.com/VigyatMahajan"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-300 transition-colors underline underline-offset-2"
            >
              Vigyat Mahajan
            </a>
          </p>
        </footer>
      </div>
    </div>
  )
}
