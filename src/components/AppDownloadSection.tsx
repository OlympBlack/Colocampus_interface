import { Bell, MessageSquare, ShieldCheck } from 'lucide-react'

const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=bj.colocampus.app'
const APP_STORE_URL = 'https://apps.apple.com/app/colocampus/id000000000'

function GooglePlayBadge() {
  return (
    <a
      href={PLAY_STORE_URL}
      target="_blank"
      rel="noreferrer"
      style={{ borderRadius: '14px' }}
      className="group inline-flex items-center gap-3 border border-white/15 bg-slate-950/90 px-4 py-2.5 text-white no-underline shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a4c639]/60 hover:bg-slate-950"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden="true">
        <path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.99 1.99 0 0 1-.61-1.44V3.254c0-.545.22-1.07.61-1.44z" />
        <path fill="#34A853" d="M17.207 8.586L13.793 12l3.414 3.414 3.86-2.206c.88-.503.88-1.913 0-2.416l-3.86-2.206z" />
        <path fill="#FBBC05" d="M3.61 22.186L13.793 12l3.414 3.414-12.14 6.938a1.99 1.99 0 0 1-1.457-.166z" />
        <path fill="#EA4335" d="M17.207 8.586L5.067 1.648a1.99 1.99 0 0 0-1.457.166L13.793 12l3.414-3.414z" />
      </svg>
      <div className="text-left leading-tight">
        <span className="block text-[9.5px] font-semibold uppercase tracking-wider text-slate-300">
          Disponible sur
        </span>
        <span className="block text-sm font-bold tracking-tight text-white">
          Google Play
        </span>
      </div>
    </a>
  )
}

function AppStoreBadge() {
  return (
    <a
      href={APP_STORE_URL}
      target="_blank"
      rel="noreferrer"
      style={{ borderRadius: '14px' }}
      className="group inline-flex items-center gap-3 border border-white/15 bg-slate-950/90 px-4 py-2.5 text-white no-underline shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a4c639]/60 hover:bg-slate-950"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6 shrink-0 text-white" aria-hidden="true">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.08-.52 2.72-1.3z" />
      </svg>
      <div className="text-left leading-tight">
        <span className="block text-[9.5px] font-semibold text-slate-300">
          Télécharger dans
        </span>
        <span className="block text-sm font-bold tracking-tight text-white">
          l&apos;App Store
        </span>
      </div>
    </a>
  )
}

export function AppDownloadSection() {
  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border border-slate-800 px-6 py-10 sm:px-10 sm:py-12 lg:px-14 shadow-[0_24px_60px_rgba(15,23,42,0.18)]">
        {/* Halo subtil d'accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#a4c639]/15 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Colonne Texte & Boutons Stores */}
          <div className="lg:col-span-7 text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#a4c639]/35 bg-[#a4c639]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#d9f99d]">
              Application mobile officielle
            </span>

            <h2
              style={{ margin: '14px 0 0 0', lineHeight: 1.18 }}
              className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white"
            >
              ColoCampus dans votre poche,{' '}
              <span className="text-[#bef264]">sur Android et iOS</span>
            </h2>

            <p className="mt-3 text-xs sm:text-sm md:text-base leading-relaxed text-slate-300 max-w-xl m-0">
              Recevez les nouvelles chambres disponibles près de votre campus en temps réel, échangez instantanément avec les propriétaires et suivez vos demandes où que vous soyez.
            </p>

            {/* Points clés compacts */}
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-[#a4c639]" />
                Alertes nouvelles annonces
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-[#a4c639]" />
                Messagerie directe
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#a4c639]" />
                Profils vérifiés
              </span>
            </div>

            {/* Bandeaux officiels des Stores */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <GooglePlayBadge />
              <AppStoreBadge />
            </div>
          </div>

          {/* Colonne Aperçu Mobile Minimaliste */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[275px] rounded-[28px] border border-white/15 bg-slate-950 p-3 shadow-2xl">
              <div className="rounded-[20px] bg-slate-50 p-3.5 text-slate-900">
                {/* Barre supérieure app */}
                <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <img
                      src="/icons/icon-192x192.png"
                      alt="ColoCampus"
                      className="h-6 w-6 rounded-lg object-cover"
                    />
                    <span className="text-xs font-extrabold tracking-tight text-slate-900">
                      Colo<span className="text-[#6f8d21]">campus</span>
                    </span>
                  </div>
                  <span className="rounded-full bg-[#f4f8e6] px-2 py-0.5 text-[9.5px] font-bold text-[#4b6314]">
                    En direct
                  </span>
                </div>

                {/* Aperçu notification */}
                <div className="mt-3 rounded-xl bg-slate-900 p-2.5 text-white">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Nouvelle offre · UAC</span>
                    <span className="text-[#bef264] font-bold">À l&apos;instant</span>
                  </div>
                  <p className="m-0 mt-1 text-[11.5px] font-bold text-white leading-snug">
                    Chambre sanitaire à Zogbadjè
                  </p>
                  <p className="m-0 mt-0.5 text-[11px] font-extrabold text-[#bef264]">
                    25 000 FCFA / mois
                  </p>
                </div>

                {/* Aperçu carte secondaire */}
                <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>Tankpè · Colocation</span>
                    <span className="font-semibold text-emerald-600">Vérifié</span>
                  </div>
                  <p className="m-0 mt-1 text-[11.5px] font-bold text-slate-900 leading-snug">
                    Place libre en 2 chambres salon
                  </p>
                  <p className="m-0 mt-0.5 text-[11px] font-extrabold text-slate-800">
                    15 000 FCFA / mois
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

