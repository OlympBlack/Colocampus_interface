import { Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react'
import { usePlatformSettings } from '../hooks/usePlatformSettings'
import { PwaInstallButton } from '../components/PwaInstallPrompt'

export function SiteFooter() {
  const { settings } = usePlatformSettings()

  return (
    <>
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
            {/* Colonne 1 : Marque */}
            <div className="md:col-span-5">
              <a
                href="#/"
                className="inline-flex items-center gap-2.5 no-underline mb-3"
              >
                <img
                  src="/assets/images/colocampus_icon_light.png?v=20261102b"
                  alt="ColoCampus"
                  className="h-9 w-auto object-contain"
                />
                <span className="text-xl font-extrabold tracking-tight text-white">
                  Colo<span className="text-[#a4c639]">campus</span>
                </span>
              </a>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-400 max-w-md m-0">
                {settings.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <PwaInstallButton
                  label="Installer l'application"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    color: '#ffffff',
                    borderColor: 'rgba(255, 255, 255, 0.16)',
                  }}
                />
              </div>
            </div>

            {/* Colonne 2 : Navigation */}
            <div className="md:col-span-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3.5 m-0">
                Plateforme
              </h4>
              <ul className="space-y-2.5 text-sm list-none p-0 m-0">
                <li>
                  <a href="#/annonces" style={{ color: '#ffffff' }} className="hover:text-[#bef264] transition-colors no-underline">
                    Toutes les annonces
                  </a>
                </li>
                <li>
                  <a href="#/boutiques" style={{ color: '#ffffff' }} className="hover:text-[#bef264] transition-colors no-underline">
                    Boutiques partenaires
                  </a>
                </li>
                <li>
                  <a href="#/forfaits-publications" style={{ color: '#ffffff' }} className="hover:text-[#bef264] transition-colors no-underline">
                    Forfaits démarcheurs
                  </a>
                </li>
                <li>
                  <a href="#/publier" style={{ color: '#ffffff' }} className="hover:text-[#bef264] transition-colors no-underline">
                    Publier une annonce
                  </a>
                </li>
                <li>
                  <a href="#/mentions-legales" style={{ color: '#ffffff' }} className="hover:text-[#bef264] transition-colors no-underline">
                    Mentions légales
                  </a>
                </li>
              </ul>
            </div>

            {/* Colonne 3 : Coordonnées directes */}
            <div className="md:col-span-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3.5 m-0">
                Assistance & Contact
              </h4>
              <ul className="space-y-3 text-sm list-none p-0 m-0">
                <li className="flex items-center gap-2.5 text-white">
                  <Mail size={15} className="shrink-0 text-[#a4c639]" />
                  <a
                    href={`mailto:${settings.email_contact || 'contact@colocampus.bj'}`}
                    style={{ color: '#ffffff' }}
                    className="hover:text-[#bef264] transition-colors no-underline truncate"
                  >
                    {settings.email_contact || 'contact@colocampus.bj'}
                  </a>
                </li>
                <li className="flex items-center gap-2.5 text-white">
                  <Phone size={15} className="shrink-0 text-[#a4c639]" />
                  <a
                    href={`tel:${(settings.telephone || '+229 01 54 47 00 02').replace(/\s/g, '')}`}
                    style={{ color: '#ffffff' }}
                    className="hover:text-[#bef264] transition-colors no-underline"
                  >
                    {settings.telephone || '+229 01 54 47 00 02'}
                  </a>
                </li>
                <li className="flex items-start gap-2.5 text-slate-400 text-xs leading-relaxed">
                  <MapPin size={15} className="shrink-0 text-[#a4c639] mt-0.5" />
                  <span>{settings.campus_localisation || 'Abomey-Calavi • Cotonou • Parakou • Abomey • Porto-Novo'}</span>
                </li>
              </ul>

              <a
                href="#/contact"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:border-[#a4c639] hover:text-[#bef264] transition-colors no-underline"
              >
                <span>Écrire au support</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      <div className="sub-footer bg-slate-950 border-t border-slate-900 py-4 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-xs text-slate-500 m-0">
            Copyright © {new Date().getFullYear()} {settings.nom_plateforme} —{' '}
            {settings.copyright_texte?.startsWith(settings.nom_plateforme)
              ? settings.copyright_texte.slice(settings.nom_plateforme.length).replace(/^[\s.—]+/, '')
              : settings.copyright_texte}{' '}
            {settings.signature_texte}{' '}
            <a href={settings.signature_url} target="_blank" rel="noreferrer" style={{ color: '#ffffff' }} className="hover:text-[#bef264]">
              {settings.signature_auteur}
            </a>
          </p>
        </div>
      </div>
    </>
  )
}
