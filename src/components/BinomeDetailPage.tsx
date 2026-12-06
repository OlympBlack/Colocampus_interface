import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  MapPin,
  Heart,
  Flag,
  MessageCircle,
  Lock,
  Phone,
  X,
  ChevronRight,
  Home,
  Wallet,
  Shield,
  Upload,
  CheckCircle2,
  Users,
} from 'lucide-react'
import type { Annonce, AuthSession } from '../types'
import { addFavorite, removeFavorite, fetchAnnouncementConversation } from '../services/api'
import { formatPrice, formatRoomType } from '../utils/format'
import { getKycDocumentLabel, getKycVerificationUrl } from '../utils/auth'
import { SimilarAnnouncements } from './SimilarAnnouncements'
import { ReportModal } from './ReportModal'
import type { ToastDraft } from './ToastViewport'

interface BinomeDetailPageProps {
  announcement: Annonce
  similarAnnouncements: Annonce[]
  session: AuthSession | null
  onToast: (toast: ToastDraft) => void
}

function hasUnlockedVerifiedAccess(session: AuthSession | null) {
  if (!session) return false
  return (
    session.user.statut_verification === 'valide' ||
    session.user.documents_identite?.some((d) => d.statut_verification === 'valide')
  )
}

function buildWhatsappContactUrl(phone: string, title: string) {
  const digits = (phone || '').replace(/[^\d]/g, '')
  const text = encodeURIComponent(
    `Bonjour, je vous contacte sur ColoCampus au sujet de votre recherche de binôme : "${title}".`
  )
  return `https://wa.me/${digits}?text=${text}`
}

export function BinomeDetailPage({
  announcement,
  similarAnnouncements,
  session,
  onToast,
}: BinomeDetailPageProps) {
  const [favoriteNotice, setFavoriteNotice] = useState<string | null>(null)
  const [isSavingFavorite, setIsSavingFavorite] = useState(false)
  const [isFavorited, setIsFavorited] = useState<boolean>(Boolean(announcement.est_favori))
  const [isLoginPromptOpen, setIsLoginPromptOpen] = useState(false)
  const [isKycPromptOpen, setIsKycPromptOpen] = useState(false)
  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [isOpeningChat, setIsOpeningChat] = useState(false)

  useEffect(() => {
    setIsFavorited(Boolean(announcement.est_favori))
  }, [announcement.est_favori])

  const hasPhone = Boolean(announcement.user.telephone)
  const isOwnAnnouncement = Boolean(session && announcement.user.id && session.user.id === announcement.user.id)
  const canContact = Boolean(hasUnlockedVerifiedAccess(session) && hasPhone && !isOwnAnnouncement)
  const isUnverifiedUser = Boolean(session && !hasUnlockedVerifiedAccess(session) && !isOwnAnnouncement)

  const user = announcement.user
  const profil = user.profil
  const school = profil?.etablissement || 'Campus'
  const filiere = profil?.filiere || 'Étudiant'
  const niveau = profil?.niveau || ''
  const sexeLabel = profil?.sexe === 'F' ? 'Étudiante' : 'Étudiant'

  async function handleToggleFavorite() {
    if (!session) return
    setIsSavingFavorite(true)
    try {
      if (isFavorited) {
        const response = await removeFavorite(session.token, announcement.id)
        setIsFavorited(false)
        setFavoriteNotice(response.message || 'Annonce retirée de vos favoris.')
        onToast({ tone: 'info', title: 'Favoris', message: 'Annonce retirée de vos favoris.' })
      } else {
        const response = await addFavorite(session.token, announcement.id)
        setIsFavorited(true)
        setFavoriteNotice(response.message || 'Annonce enregistrée dans vos favoris.')
        onToast({ tone: 'success', title: 'Favoris', message: 'Annonce enregistrée dans vos favoris.' })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Action impossible.'
      setFavoriteNotice(msg)
      onToast({ tone: 'error', title: 'Erreur', message: msg })
    } finally {
      setIsSavingFavorite(false)
    }
  }

  async function handleOpenChat() {
    if (!session || !announcement) return
    setIsOpeningChat(true)
    try {
      const response = await fetchAnnouncementConversation(session.token, announcement.id)
      setIsContactModalOpen(false)
      window.dispatchEvent(
        new CustomEvent('open-messenger', {
          detail: { conversation: response.data.conversation },
        })
      )
    } catch (err: any) {
      const msg = err?.payload?.message || err?.message || "Impossible d'ouvrir la messagerie."
      onToast({ tone: 'error', title: 'Erreur', message: msg })
    } finally {
      setIsOpeningChat(false)
    }
  }

  const studentDisplayName = user.prenoms || user.name || 'Étudiant ColoCampus'

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-14">
      {/* ── Navigation compacte ── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-3 flex items-center justify-between gap-3">
        <a
          href="#/"
          onClick={(e) => {
            if (window.history.length > 1) {
              e.preventDefault()
              window.history.back()
            }
          }}
          style={{ borderRadius: '9999px' }}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors no-underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour</span>
        </a>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#d9f99d]">
          <Users className="w-3 h-3" />
          <span>Quête de binôme</span>
        </span>
      </div>

      {/* ── Contenu Principal ── */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

          {/* ════ Colonne Principale (8 cols) ════ */}
          <div className="lg:col-span-8">
            <article className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-5">

              {/* En-tête Étudiant compact */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3 min-w-0">
                  {user.photo_profil ? (
                    <img
                      src={user.photo_profil}
                      alt={studentDisplayName}
                      className="w-12 h-12 rounded-full object-cover border border-slate-200 bg-slate-100 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#a4c639] to-[#6f8d21] text-white flex items-center justify-center font-bold text-base shrink-0">
                      {studentDisplayName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2
                        style={{ fontSize: '16px', lineHeight: 1.25, margin: 0 }}
                        className="font-bold text-slate-900 truncate"
                      >
                        {studentDisplayName}
                      </h2>
                      {user.statut_verification === 'valide' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" />
                          Vérifié
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 m-0 truncate">
                      {sexeLabel} · {filiere} · {school} {niveau ? `(${niveau})` : ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Titre de la quête */}
              <div>
                <h1
                  style={{ fontSize: '21px', lineHeight: 1.3, margin: 0 }}
                  className="font-extrabold text-slate-900 tracking-tight"
                >
                  {announcement.titre}
                </h1>
              </div>

              {/* Bandeau compact des 3 critères clés */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-xl bg-slate-50 border border-slate-200/70 p-3">
                <div className="flex items-center gap-2.5 px-1.5 py-1">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f4f8e6] text-[#5c7316]">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Quartier</span>
                    <span className="block text-xs sm:text-[13px] font-bold text-slate-900 leading-snug break-words">{announcement.quartier}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 px-1.5 py-1 sm:border-l sm:border-slate-200/80 sm:pl-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f4f8e6] text-[#5c7316]">
                    <Wallet className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Budget / pers</span>
                    <span className="block text-xs sm:text-[13px] font-bold text-slate-900 truncate">{formatPrice(announcement.loyer)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 px-1.5 py-1 sm:border-l sm:border-slate-200/80 sm:pl-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f4f8e6] text-[#5c7316]">
                    <Home className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Format</span>
                    <span className="block text-xs sm:text-[13px] font-bold text-slate-900 leading-snug break-words">
                      {announcement.type_chambre ? formatRoomType(announcement.type_chambre) : '2 Chambres salon'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="pt-1">
                <h3
                  style={{ fontSize: '12px', margin: '0 0 6px 0' }}
                  className="font-bold uppercase tracking-wider text-slate-400"
                >
                  À propos de la recherche
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed whitespace-pre-line m-0">
                  {announcement.description}
                </p>
              </div>

              {/* Note discrète intégrée */}
              <div className="rounded-xl bg-slate-50/90 border border-slate-200/60 px-3.5 py-2.5 text-[11.5px] text-slate-500 leading-relaxed">
                <strong className="text-slate-700">Recherche conjointe :</strong> cet étudiant n&apos;a pas encore de chambre louée — l&apos;objectif est de visiter et louer ensemble à {announcement.quartier}.
              </div>
            </article>
          </div>

          {/* ════ Colonne Latérale (4 cols) ════ */}
          <aside className="lg:col-span-4 lg:sticky lg:top-6">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs">
              <div className="pb-4 border-b border-slate-100">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  Budget par colocataire
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-slate-900">
                    {formatPrice(announcement.loyer)}
                  </span>
                  <span className="text-xs font-medium text-slate-500">/ mois</span>
                </div>
                <p className="text-[11.5px] text-slate-500 mt-1 m-0">
                  Loyer et caution partagés à parts égales.
                </p>
              </div>

              {/* Bouton de Contact Principal */}
              <div className="pt-4 flex flex-col gap-2.5">
                {canContact ? (
                  <button
                    type="button"
                    onClick={() => setIsContactModalOpen(true)}
                    style={{ border: 'none', borderRadius: '12px' }}
                    className="w-full h-11 px-4 bg-[#a4c639] hover:bg-[#8fad26] text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Contacter l&apos;étudiant</span>
                  </button>
                ) : isUnverifiedUser && hasPhone ? (
                  <button
                    type="button"
                    onClick={() => setIsKycPromptOpen(true)}
                    style={{ border: 'none', borderRadius: '12px' }}
                    className="w-full h-11 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Certifier mon compte</span>
                  </button>
                ) : !session && hasPhone ? (
                  <button
                    type="button"
                    onClick={() => setIsLoginPromptOpen(true)}
                    style={{ border: 'none', borderRadius: '12px' }}
                    className="w-full h-11 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Se connecter pour contacter</span>
                  </button>
                ) : isOwnAnnouncement ? (
                  <button
                    type="button"
                    disabled
                    style={{ border: 'none', borderRadius: '12px' }}
                    className="w-full h-11 px-4 bg-slate-100 text-slate-400 font-semibold text-xs cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span>Votre propre annonce</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    style={{ border: 'none', borderRadius: '12px' }}
                    className="w-full h-11 px-4 bg-slate-100 text-slate-400 font-semibold text-xs cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Contact non disponible</span>
                  </button>
                )}

                {/* Banner clarification pour étudiant non certifié */}
                {isUnverifiedUser && (
                  <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-left">
                    <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs mb-1">
                      <Shield className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Certification requise</span>
                    </div>
                    <p className="text-[11.5px] text-amber-800 leading-relaxed mb-2.5 m-0">
                      {session?.user.statut_verification === 'en_attente' || session?.user.statut_verification === 'pending_validation'
                        ? 'Vos pièces sont en cours de vérification par notre équipe. Dès validation, vous pourrez échanger avec ce binôme.'
                        : `Pour votre sécurité et celle des colocataires, certifiez votre compte avec ${getKycDocumentLabel(session?.user.role)}.`}
                    </p>
                    <a
                      href={getKycVerificationUrl(session?.user.role)}
                      style={{ borderRadius: '10px' }}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition no-underline"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {session?.user.statut_verification === 'en_attente' || session?.user.statut_verification === 'pending_validation'
                          ? 'Vérifier mon statut'
                          : 'Déposer mes documents'}
                      </span>
                    </a>
                  </div>
                )}

                {/* Invite de connexion si non connecté */}
                {!session && hasPhone && isLoginPromptOpen && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left">
                    <strong className="text-xs font-semibold text-slate-900 block mb-1">
                      Connexion requise
                    </strong>
                    <p className="text-[11.5px] text-slate-500 mb-2.5 leading-relaxed m-0">
                      Connectez-vous pour échanger avec cet étudiant.
                    </p>
                    <div className="flex gap-2">
                      <a
                        href="#/connexion"
                        style={{ borderRadius: '10px' }}
                        className="flex-1 py-2 text-center bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 no-underline"
                      >
                        Se connecter
                      </a>
                      <button
                        type="button"
                        onClick={() => setIsLoginPromptOpen(false)}
                        style={{ borderRadius: '10px' }}
                        className="flex-1 py-2 bg-white border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                      >
                        Plus tard
                      </button>
                    </div>
                  </div>
                )}

                {/* Actions secondaires compactes sur une ligne */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  {session ? (
                    <button
                      type="button"
                      disabled={isSavingFavorite}
                      onClick={() => void handleToggleFavorite()}
                      style={{ borderRadius: '9999px' }}
                      className={`flex-1 py-2 px-3 border font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                        isFavorited
                          ? 'border-[#FDA4AF] bg-[#FFF1F2] text-[#E11D48]'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
                      <span>
                        {isSavingFavorite
                          ? '...'
                          : isFavorited
                            ? 'En favoris'
                            : 'Sauvegarder'}
                      </span>
                    </button>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(true)}
                    style={{ border: 'none', background: 'transparent' }}
                    className="py-2 px-2.5 text-xs font-medium text-slate-400 hover:text-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Signaler</span>
                  </button>
                </div>

                {favoriteNotice && (
                  <p className="text-[11px] text-center text-slate-500 m-0">{favoriteNotice}</p>
                )}
              </div>
            </div>
          </aside>

        </div>
      </main>

      {/* ── Modal d'explication de certification obligatoire ── */}
      {isKycPromptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div
            className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden text-left"
            role="dialog"
            aria-modal="true"
          >
            <div className="p-6 bg-amber-50 border-b border-amber-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-base">
                  <Shield className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-amber-700">Sécurité ColoCampus</div>
                  <h3 className="font-bold text-slate-900 text-base">Certification requise</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsKycPromptOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Pour assurer la sécurité entre étudiants et garantir la transparence des recherches de colocation, vous devez certifier votre compte avant d’accéder au numéro et au chat.
              </p>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                <strong className="block font-semibold text-slate-900 mb-1">Pièces acceptées :</strong>
                Déposez simplement <strong>{getKycDocumentLabel(session?.user.role)}</strong>. Le bouton ci-dessous vous redirige directement vers l'espace de dépôt de documents.
              </div>

              <div className="flex gap-2.5 pt-2">
                <a
                  href={getKycVerificationUrl(session?.user.role)}
                  onClick={() => setIsKycPromptOpen(false)}
                  className="flex-1 py-2.5 px-4 text-center rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold transition flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Déposer ma pièce</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsKycPromptOpen(false)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-medium transition"
                >
                  Plus tard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal de Contact (WhatsApp & Chat - Bottom sheet sur mobile) ── */}
      {isContactModalOpen && canContact && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-xs"
          onClick={() => setIsContactModalOpen(false)}
        >
          <div
            className="bg-white w-full max-w-md rounded-t-[24px] sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-left pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-0"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            style={{ animation: 'hero-fade-up 0.3s cubic-bezier(0.2,0.8,0.2,1) both' }}
          >
            {/* Poignée tactile mobile style LinkedIn */}
            <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mt-2.5 mb-1 sm:hidden" />

            <div className="p-5 sm:p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-base shadow-xs">
                  {studentDisplayName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm leading-tight">{studentDisplayName}</h3>
                  <div className="text-xs text-slate-500 mt-0.5">{school} • {filiere}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsContactModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 sm:bg-transparent text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 flex flex-col gap-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Choisir un canal de contact :
              </p>

              {/* WhatsApp */}
              <a
                href={buildWhatsappContactUrl(announcement.user.telephone ?? '', announcement.titre)}
                target="_blank"
                rel="noreferrer"
                onClick={() => setIsContactModalOpen(false)}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-slate-900 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-slate-900">
                      Discuter sur WhatsApp
                    </div>
                    <div className="text-xs text-slate-500">Contact direct par message</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </a>

              {/* Chat Interne */}
              <button
                type="button"
                onClick={handleOpenChat}
                disabled={isOpeningChat}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all text-slate-900 group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                    {isOpeningChat ? (
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin inline-block" />
                    ) : (
                      <MessageCircle className="w-4 h-4" />
                    )}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-sm text-slate-900">
                      Messagerie ColoCampus
                    </div>
                    <div className="text-xs text-slate-500">Discussion interne sur la plateforme</div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal de Signalement ── */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        annonce={announcement}
        session={session}
        onToast={onToast}
      />

      {/* ── Annonces Similaires ── */}
      <SimilarAnnouncements announcements={similarAnnouncements} />
    </div>
  )
}
