import { MapPin } from 'lucide-react'
import type { Annonce } from '../types'
import {
  formatPrice,
  formatRoomType,
  formatAnnouncementType,
  getPrimaryImage,
} from '../utils/format'
import { BinomeCard } from './BinomeCard'

interface AnnonceCardProps {
  annonce: Annonce
  className?: string
}

/**
 * Carte d'annonce ColoCampus épurée :
 * - RECHERCHE_BINOME : carte profil étudiant dédié (BinomeCard)
 * - Logements / Colocations : carte éditoriale entièrement cliquable sans bouton superflu
 */
export function AnnonceCard({ annonce, className = '' }: AnnonceCardProps) {
  if (annonce.type_annonce === 'RECHERCHE_BINOME') {
    return <BinomeCard annonce={annonce} className={className} />
  }

  const imageUrl = getPrimaryImage(annonce)
  const roomTypeLabel = annonce.type_chambre
    ? formatRoomType(annonce.type_chambre)
    : formatAnnouncementType(annonce.type_annonce)

  return (
    <a
      href={`#/annonces/${annonce.id}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-white text-left no-underline transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] ${
        annonce.est_boostee
          ? 'border-[#a4c639] ring-1 ring-[#a4c639]/30'
          : 'border-slate-200/90 hover:border-slate-300'
      } ${className}`.trim()}
      title={annonce.titre}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        {annonce.est_boostee && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-[#0f172a]/85 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#d9f99d] backdrop-blur-xs">
            À la une
          </span>
        )}
        <img
          src={imageUrl}
          alt={annonce.titre}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="m-0 flex items-center gap-1.5 truncate text-xs font-medium text-slate-500">
            <MapPin size={13} className="shrink-0 text-[#6f8d21]" />
            <span className="truncate">
              {annonce.quartier} · {roomTypeLabel}
            </span>
          </p>

          <h4 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#5c7316]">
            {annonce.titre}
          </h4>
        </div>

        <div className="mt-3 flex items-baseline gap-1 pt-2 border-t border-slate-100">
          <span className="text-base font-extrabold text-slate-900">
            {formatPrice(annonce.loyer)}
          </span>
          <span className="text-xs font-medium text-slate-500">/ mois</span>
        </div>
      </div>
    </a>
  )
}
