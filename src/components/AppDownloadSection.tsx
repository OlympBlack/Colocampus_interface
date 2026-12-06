const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=bj.colocampus.app'
const APP_STORE_URL = 'https://apps.apple.com/app/colocampus/id000000000'
const BANNER_SRC = encodeURI('/assets/images/Téléchargez l’application Colocampus.png')

export function AppDownloadSection() {
  return (
    <section className="py-8 sm:py-12 px-4 sm:px-6 max-w-7xl mx-auto">
      <div className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.14)] border border-slate-200/80">
        <img
          src={BANNER_SRC}
          alt="Téléchargez l'application Colocampus sur Google Play et App Store"
          loading="lazy"
          className="block w-full h-auto select-none"
        />

        {/* Zone cliquable : Google Play */}
        <a
          href={PLAY_STORE_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Disponible sur Google Play"
          title="Télécharger sur Google Play"
          style={{
            left: '6.3%',
            top: '70.8%',
            width: '17%',
            height: '14.6%',
            borderRadius: '10px',
          }}
          className="absolute z-10 cursor-pointer transition-all duration-200 hover:bg-white/10 hover:ring-2 hover:ring-[#bef264]/80 focus-visible:outline-2 focus-visible:outline-[#bef264]"
        />

        {/* Zone cliquable : App Store */}
        <a
          href={APP_STORE_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Télécharger sur l'App Store"
          title="Télécharger sur l'App Store"
          style={{
            left: '25.2%',
            top: '70.8%',
            width: '17%',
            height: '14.6%',
            borderRadius: '10px',
          }}
          className="absolute z-10 cursor-pointer transition-all duration-200 hover:bg-white/10 hover:ring-2 hover:ring-[#bef264]/80 focus-visible:outline-2 focus-visible:outline-[#bef264]"
        />
      </div>
    </section>
  )
}
