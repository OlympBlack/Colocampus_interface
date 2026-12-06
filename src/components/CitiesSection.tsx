import { useMemo } from 'react'
import { BENIN_CITIES, matchesCity, type BeninCity } from '../constants/cities'
import { useAnnouncements } from '../hooks/useAnnouncements'
import { MapPin } from 'lucide-react'

export function CitiesSection() {
  const { announcements } = useAnnouncements()

  const countsBySlug = useMemo(() => {
    const map: Record<string, number> = {}
    BENIN_CITIES.forEach((city) => {
      const matches = announcements.filter((a) => matchesCity(a, city)).length
      map[city.slug] = matches > 0 ? matches : city.fallbackCount
    })
    return map
  }, [announcements])

  function handleSelectCity(city: BeninCity) {
    window.location.hash = `#/villes/${city.slug}`
  }

  return (
    <section className="py-8 sm:py-12 px-4 max-w-7xl mx-auto">
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-sans m-0">
            Villes <span className="text-[#6f8d21]">universitaires</span>
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500 max-w-xl font-normal m-0">
            Sélectionnez votre ville pour accéder directement aux logements vérifiés autour de votre campus.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {BENIN_CITIES.map((city) => {
          const count = countsBySlug[city.slug] ?? city.fallbackCount

          return (
            <button
              key={city.slug}
              type="button"
              onClick={() => handleSelectCity(city)}
              style={{ border: 'none', padding: 0 }}
              className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-900 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(15,23,42,0.16)] cursor-pointer"
            >
              <img
                src={city.image}
                alt={city.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-900 backdrop-blur-xs">
                {city.campusName}
              </span>

              <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                <div className="flex items-center gap-1.5 text-sm sm:text-base font-extrabold leading-tight">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#bef264]" />
                  <span className="truncate">{city.name}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-slate-200">
                  <span>
                    {count} {count > 1 ? 'offres' : 'offre'}
                  </span>
                  <span className="font-semibold text-[#d9f99d]">{city.startingPrice}</span>
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
