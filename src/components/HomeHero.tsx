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

  return (
    <section className="home-search-strip relative z-20 px-3 sm:px-4">
      <div className="max-w-6xl mx-auto">
        <form
          onSubmit={handleSubmit}
          className="-mt-8 sm:-mt-10 rounded-2xl lg:rounded-full bg-white p-2 sm:p-2.5 shadow-[0_18px_45px_rgba(15,23,42,0.14)] border border-slate-200/80"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-0">
            {/* Segment 1 : Université */}
            <label className="flex-1 min-w-0 flex items-center gap-2.5 px-3.5 py-2 rounded-xl lg:rounded-none lg:border-r lg:border-slate-200/80 cursor-pointer hover:bg-slate-50/70 transition-colors m-0">
              <Building2 size={17} className="shrink-0 text-[#6f8d21]" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Université
                </span>
                <select
                  value={universite}
                  onChange={(e) => {
                    setUniversite(e.target.value)
                    setQuartier('')
                  }}
                  style={{ border: 'none', boxShadow: 'none' }}
                  className="w-full bg-transparent p-0 text-xs sm:text-[13px] font-semibold text-slate-900 outline-none cursor-pointer truncate"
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

            {/* Segment 2 : Quartier */}
            <label className="flex-1 min-w-0 flex items-center gap-2.5 px-3.5 py-2 rounded-xl lg:rounded-none lg:border-r lg:border-slate-200/80 cursor-pointer hover:bg-slate-50/70 transition-colors m-0">
              <MapPin size={17} className="shrink-0 text-[#6f8d21]" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Quartier
                </span>
                <select
                  value={quartier}
                  onChange={(e) => setQuartier(e.target.value)}
                  style={{ border: 'none', boxShadow: 'none' }}
                  className="w-full bg-transparent p-0 text-xs sm:text-[13px] font-semibold text-slate-900 outline-none cursor-pointer truncate"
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

            {/* Segment 3 : Budget Min - Max */}
            <div className="flex-1 min-w-0 flex items-center gap-2.5 px-3.5 py-2 rounded-xl lg:rounded-none hover:bg-slate-50/70 transition-colors">
              <Wallet size={17} className="shrink-0 text-[#6f8d21]" />
              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Budget (FCFA)
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={prixMin}
                    onChange={(e) => setPrixMin(e.target.value)}
                    placeholder="Min"
                    style={{ border: 'none', boxShadow: 'none' }}
                    className="w-full min-w-0 bg-transparent p-0 text-xs sm:text-[13px] font-semibold text-slate-900 outline-none placeholder:text-slate-400"
                  />
                  <span className="text-slate-300 text-xs">–</span>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={prixMax}
                    onChange={(e) => setPrixMax(e.target.value)}
                    placeholder="Max"
                    style={{ border: 'none', boxShadow: 'none' }}
                    className="w-full min-w-0 bg-transparent p-0 text-xs sm:text-[13px] font-semibold text-slate-900 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1 lg:pt-0 lg:pl-2 shrink-0">
              {hasSearched && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Réinitialiser les filtres"
                  aria-label="Réinitialiser les filtres"
                  style={{ border: 'none' }}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition cursor-pointer shrink-0"
                >
                  <RotateCcw size={15} />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenFilters}
                style={{ border: 'none' }}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl lg:rounded-full bg-slate-100 px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-200/80 transition cursor-pointer shrink-0"
              >
                <SlidersHorizontal size={14} />
                <span>Filtres</span>
              </button>

              <button
                type="submit"
                style={{ border: 'none' }}
                className="flex-1 lg:flex-initial inline-flex h-10 items-center justify-center gap-2 rounded-xl lg:rounded-full bg-[#a4c639] px-5 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-[#8fad26] active:scale-95 cursor-pointer shrink-0"
              >
                <Search size={15} />
                <span>Rechercher</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  )
}
