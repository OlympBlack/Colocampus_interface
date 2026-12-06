import { useEffect, useState, type FormEvent } from 'react'
import { Building2, MapPin, RotateCcw, Search, SlidersHorizontal, Wallet } from 'lucide-react'
import { useQuartierNames, useUniversites } from '../hooks/useUniversites'
import type { ExplorerFilters } from './FilterDrawer'

type HomeHeroProps = {
  filters: ExplorerFilters
  onChangeFilters: (nextFilters: ExplorerFilters) => void
  onOpenFilters: () => void
}

function parseAmount(value: string) {
  const next = Number(value)
  return Number.isFinite(next) && next > 0 ? Math.round(next) : 0
}

function normalizeRange(minValue: string, maxValue: string) {
  const min = parseAmount(minValue)
  const max = parseAmount(maxValue)

  if (min > 0 && max > 0 && min > max) {
    return { min: String(max), max: String(min) }
  }

  return { min: minValue, max: maxValue }
}

export function HomeHero({ filters, onChangeFilters, onOpenFilters }: HomeHeroProps) {
  const [quartier, setQuartier] = useState('')
  const [universite, setUniversite] = useState('')
  const { universities } = useUniversites()
  const quartierOptions = useQuartierNames(universite || undefined)
  const [prixMin, setPrixMin] = useState('')
  const [prixMax, setPrixMax] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  useEffect(() => {
    setQuartier(filters.quartier)
    setUniversite(filters.universite)
    setPrixMin(filters.prixMin)
    setPrixMax(filters.prixMax)
    setHasSearched(Boolean(filters.propertyType || filters.quartier || filters.universite || filters.prixMin || filters.prixMax))
  }, [filters])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const normalized = normalizeRange(prixMin, prixMax)
    const nextFilters: ExplorerFilters = {
      ...filters,
      quartier: quartier.trim(),
      universite: universite.trim(),
      prixMin: normalized.min,
      prixMax: normalized.max,
    }

    setPrixMin(normalized.min)
    setPrixMax(normalized.max)
    setHasSearched(Boolean(nextFilters.propertyType || nextFilters.quartier || nextFilters.universite || nextFilters.prixMin || nextFilters.prixMax))
    onChangeFilters(nextFilters)

    const params = new URLSearchParams()
    if (nextFilters.prixMin) params.set('prix_min', nextFilters.prixMin)
    if (nextFilters.prixMax) params.set('prix_max', nextFilters.prixMax)
    if (nextFilters.quartier) params.set('quartier', nextFilters.quartier)
    if (nextFilters.universite) params.set('universite', nextFilters.universite)
    if (nextFilters.propertyType) params.set('type', nextFilters.propertyType)
    const qs = params.toString()
    window.location.hash = qs ? `#/recherche?${qs}` : '#/recherche'
  }

  function handleReset() {
    const nextFilters: ExplorerFilters = {
      ...filters,
      propertyType: '',
      quartier: '',
      universite: '',
      prixMin: '',
      prixMax: '',
    }

    setQuartier('')
    setUniversite('')
    setPrixMin('')
    setPrixMax('')
    setHasSearched(false)
    onChangeFilters(nextFilters)
  }

  const searchSummary = hasSearched
    ? [
        filters.propertyType || 'Tous les types',
        universite || 'Toutes les universités',
        quartier || 'Tous les quartiers',
        prixMin ? `${Number(prixMin).toLocaleString('fr-FR')} FCFA` : 'Sans minimum',
        prixMax ? `${Number(prixMax).toLocaleString('fr-FR')} FCFA` : 'Sans maximum',
      ].join(' · ')
    : 'Filtrez par université, quartier et budget pour trouver votre chambre rapidement.'

  return (
    <section className="home-search-strip relative z-20 px-3 sm:px-4">
      <div className="container">
        <form
          onSubmit={handleSubmit}
          style={{ borderRadius: '22px' }}
          className="hero-search-form -mt-10 sm:-mt-12 bg-white p-4 sm:p-5 text-left shadow-[0_18px_48px_rgba(15,23,42,0.14)] border border-slate-200/80"
        >
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.1fr)_minmax(0,0.85fr)_minmax(0,0.85fr)_auto] xl:items-end">
            {/* Université */}
            <label className="grid gap-1.5 m-0 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Université
              </span>
              <div
                style={{ borderRadius: '12px' }}
                className="flex h-11 items-center gap-2.5 border border-slate-200 bg-slate-50/80 px-3 transition focus-within:border-[#a4c639] focus-within:bg-white"
              >
                <span
                  style={{ borderRadius: '8px' }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#f4f8e6] text-[#6f8d21]"
                >
                  <Building2 size={15} />
                </span>
                <select
                  value={universite}
                  onChange={(e) => {
                    setUniversite(e.target.value)
                    setQuartier('')
                  }}
                  style={{ border: 'none', boxShadow: 'none' }}
                  className="min-w-0 flex-1 bg-transparent p-0 text-[13px] font-semibold text-slate-900 outline-none cursor-pointer"
                >
                  <option value="">Toutes les universités</option>
                  {universities.map((u) => (
                    <option key={u.code} value={u.code}>
                      {u.code} — {u.ville}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            {/* Quartier */}
            <label className="grid gap-1.5 m-0 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Quartier
              </span>
              <div
                style={{ borderRadius: '12px' }}
                className="flex h-11 items-center gap-2.5 border border-slate-200 bg-slate-50/80 px-3 transition focus-within:border-[#a4c639] focus-within:bg-white"
              >
                <span
                  style={{ borderRadius: '8px' }}
                  className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#f4f8e6] text-[#6f8d21]"
                >
                  <MapPin size={15} />
                </span>
                <select
                  value={quartier}
                  onChange={(e) => setQuartier(e.target.value)}
                  style={{ border: 'none', boxShadow: 'none' }}
                  className="min-w-0 flex-1 bg-transparent p-0 text-[13px] font-semibold text-slate-900 outline-none cursor-pointer"
                >
                  <option value="">Tous les quartiers</option>
                  {quartierOptions.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            {/* Prix minimum */}
            <label className="grid gap-1.5 m-0 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Prix minimum
              </span>
              <div
                style={{ borderRadius: '12px' }}
                className="flex h-11 min-w-0 items-center gap-2 border border-slate-200 bg-slate-50/80 px-3 transition focus-within:border-[#a4c639] focus-within:bg-white"
              >
                <Wallet size={15} className="shrink-0 text-slate-400" />
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={prixMin}
                  onChange={(e) => setPrixMin(e.target.value)}
                  placeholder="12 000"
                  style={{ border: 'none', boxShadow: 'none' }}
                  className="w-full min-w-0 flex-1 bg-transparent p-0 text-[13px] font-semibold text-slate-900 outline-none placeholder:text-slate-400"
                />
                <span className="text-[11px] font-bold text-slate-400 shrink-0">FCFA</span>
              </div>
            </label>

            {/* Prix maximum */}
            <label className="grid gap-1.5 m-0 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Prix maximum
              </span>
              <div
                style={{ borderRadius: '12px' }}
                className="flex h-11 min-w-0 items-center gap-2 border border-slate-200 bg-slate-50/80 px-3 transition focus-within:border-[#a4c639] focus-within:bg-white"
              >
                <Wallet size={15} className="shrink-0 text-slate-400" />
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={prixMax}
                  onChange={(e) => setPrixMax(e.target.value)}
                  placeholder="45 000"
                  style={{ border: 'none', boxShadow: 'none' }}
                  className="w-full min-w-0 flex-1 bg-transparent p-0 text-[13px] font-semibold text-slate-900 outline-none placeholder:text-slate-400"
                />
                <span className="text-[11px] font-bold text-slate-400 shrink-0">FCFA</span>
              </div>
            </label>

            {/* Bouton Rechercher */}
            <button
              type="submit"
              style={{ border: 'none', borderRadius: '12px' }}
              className="inline-flex h-11 items-center justify-center gap-2 bg-[#a4c639] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#8fad26] active:scale-95 cursor-pointer sm:col-span-2 lg:col-span-4 xl:col-span-1"
            >
              <Search size={15} />
              <span>Rechercher</span>
            </button>
          </div>

          {/* Ligne inférieure : résumé + actions modernes en pilules */}
          <div className="mt-3.5 flex flex-col gap-2.5 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="m-0 text-xs sm:text-[13px] text-slate-500 line-clamp-2">{searchSummary}</p>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenFilters}
                style={{ borderRadius: '9999px' }}
                className="inline-flex h-9 items-center justify-center gap-1.5 border border-[#ddeba8] bg-[#f4f8e6] px-4 text-xs font-bold text-[#4b6314] transition hover:bg-[#eaf2ce] active:scale-95 cursor-pointer"
              >
                <SlidersHorizontal size={13} />
                <span>Filtres avancés</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                style={{ borderRadius: '9999px' }}
                className="inline-flex h-9 items-center justify-center gap-1.5 border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 active:scale-95 cursor-pointer"
              >
                <RotateCcw size={13} />
                <span>Réinitialiser</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  )
}
