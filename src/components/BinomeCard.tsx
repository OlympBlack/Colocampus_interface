import type { Annonce } from '../types'
import { formatPrice, formatRoomType } from '../utils/format'
import { Users, CheckCircle2, MapPin, Home, ArrowRight, GraduationCap } from 'lucide-react'

interface BinomeCardProps {
  annonce: Annonce
  className?: string
}

/**
 * Carte dédiée aux étudiants en quête de binôme (RECHERCHE_BINOME).
 */
export function BinomeCard({ annonce, className = '' }: BinomeCardProps) {
  const user = annonce.user
  const profil = user?.profil
  const displayName = [user?.prenoms, user?.name].filter(Boolean).join(' ').trim() || 'Étudiant en recherche'
  const isVerified = user?.statut_verification === 'valide'

  const school = profil?.etablissement || 'Campus'
  const filiere = profil?.filiere || ''
  const niveau = profil?.niveau || ''
  const studentMeta = [filiere, school, niveau].filter(Boolean).join(' · ') || 'Étudiant ColoCampus'

  const roomTypeLabel = annonce.type_chambre
    ? formatRoomType(annonce.type_chambre)
    : '2 Chambres salon / Studio'

  const initials =
    displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() ?? '')
      .join('') || 'ET'

  const isRealPhoto = Boolean(
    user?.photo_profil &&
      !user.photo_profil.includes('ui-avatars.com') &&
      user.photo_profil.startsWith('http'),
  )

  return (
    <a
      href={`#/annonces/${annonce.id}`}
      className={`group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-left no-underline shadow-[0_10px_28px_rgba(15,23,42,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a4c639] ${className}`.trim()}
    >
      <div>
        {/* Badges */}
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a4c639]/40 bg-[#a4c639]/15 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[#d9f99d]">
            <Users size={11} />
            <span>Binôme</span>
          </span>

          <div className="flex items-center gap-1.5">
            {annonce.est_boostee && (
              <span className="rounded-full bg-[#a4c639] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-950">
                À la une
              </span>
            )}
            {isVerified && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-300"
                title="Profil étudiant vérifié"
              >
                <CheckCircle2 size={11} />
                <span>Vérifié</span>
              </span>
            )}
          </div>
        </div>

        {/* Profil étudiant */}
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/20 bg-slate-700">
            {isRealPhoto ? (
              <img src={user.photo_profil!} alt={displayName} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#a4c639] to-[#6f8d21] text-sm font-bold uppercase text-white">
                {initials}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h5 className="m-0 truncate text-[14.5px] font-bold text-white" title={displayName}>
              {displayName}
            </h5>
            <p className="m-0 mt-0.5 flex items-center gap-1 truncate text-xs text-slate-300" title={studentMeta}>
              <GraduationCap size={12} className="shrink-0 text-slate-400" />
              <span className="truncate">{studentMeta}</span>
            </p>
          </div>
        </div>

        {/* Titre */}
        <h4 className="mt-4 line-clamp-2 min-h-[42px] text-[15px] font-bold leading-snug text-white transition-colors group-hover:text-[#bef264]">
          {annonce.titre}
        </h4>

        {/* Critères épurés sans encadré */}
        <div className="mt-3 space-y-1.5 text-xs text-slate-300">
          <div className="flex items-center gap-2 truncate">
            <MapPin size={13} className="shrink-0 text-[#a4c639]" />
            <span className="truncate">{annonce.quartier}</span>
          </div>
          <div className="flex items-center gap-2 truncate">
            <Home size={13} className="shrink-0 text-slate-400" />
            <span className="truncate">{roomTypeLabel}</span>
          </div>
        </div>
      </div>

      {/* Pied de carte sobre */}
      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
        <div>
          <span className="text-base font-extrabold text-[#bef264]">{formatPrice(annonce.loyer)}</span>
          <span className="text-[11px] text-slate-400"> / pers</span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-white/90 transition-colors group-hover:text-[#bef264]">
          Voir le profil
          <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  )
}
