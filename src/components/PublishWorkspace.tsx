import { useEffect, useState, useId, useMemo, type ChangeEvent } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  GripVertical,
  Lock,
  Megaphone,
  ShieldCheck,
  Star,
  Trash2,
  UploadCloud,
  Users,
  Video,
} from 'lucide-react'
import { QUARTIER_OPTIONS, ROOM_TYPE_OPTIONS } from '../constants'
import { useDashboard } from '../hooks/useDashboard'
import { useQuartiers, useUniversites } from '../hooks/useUniversites'
import { acheterPack, createAnnouncement, createPublicite, fetchForfaits, fetchPortefeuille } from '../services/api'
import type {
  AnnouncementDraft,
  AuthSession,
  ForfaitPublication,
  Portefeuille,
  PubliciteDraft,
  TransactionCredit,
} from '../types'
import { getDashboardPath, getKycVerificationUrl } from '../utils/auth'
import { formatPrice, formatRoomType } from '../utils/format'
import { PageForfaits, isKkiapayReady, requestKkiapayPayment } from './PageForfaits'
import { WidgetPortefeuille } from './WidgetPortefeuille'
import type { ToastDraft } from './ToastViewport'
import { compressImages } from '../utils/imageCompressor'
import { usePlatformSettings } from '../hooks/usePlatformSettings'

interface PublishWorkspaceProps {
  session: AuthSession
  onToast: (toast: ToastDraft) => void
  onClose: () => void
}

const ANNOUNCEMENT_STEPS = [
  { id: 'type', label: 'Type' },
  { id: 'infos', label: 'Informations' },
  { id: 'medias', label: 'Médias' },
  { id: 'localisation', label: 'Localisation' },
  { id: 'recap', label: 'Récapitulatif' },
] as const

const BINOME_STEPS = [
  { id: 'type', label: 'Type' },
  { id: 'infos', label: 'Recherche' },
  { id: 'medias', label: 'Médias' },
  { id: 'recap', label: 'Récapitulatif' },
] as const

const PUBLICITE_STEPS = [
  { id: 'infos', label: 'Informations' },
  { id: 'medias', label: "Images de l'article" },
  { id: 'recap', label: 'Récapitulatif' },
] as const

const ANNOUNCEMENT_TYPE_OPTIONS: Record<string, { value: AnnouncementDraft['type_annonce']; label: string; desc: string }[]> = {
  etudiant: [
    { value: 'PLACE_LIBRE_HOTE', label: 'Place libre chez un hôte', desc: 'Vous avez déjà une chambre et cherchez un colocataire.' },
    { value: 'RECHERCHE_BINOME', label: 'Recherche de binôme', desc: 'Vous cherchez un autre étudiant pour louer ensemble.' },
  ],
  demarcheur: [
    { value: 'CHAMBRE_VIDE', label: 'Chambre vide disponible', desc: 'Chambre prête à être louée par un étudiant.' },
  ],
  admin: [
    { value: 'CHAMBRE_VIDE', label: 'Chambre vide', desc: 'Chambre étudiante complète.' },
    { value: 'PLACE_LIBRE_HOTE', label: 'Place libre chez un hôte', desc: 'Chambre partagée.' },
    { value: 'RECHERCHE_BINOME', label: 'Recherche de binôme', desc: 'Recherche de colocataire.' },
  ],
}

const STATUS_OPTIONS = [
  { value: 'available' as const, label: 'Disponible immédiatement' },
  { value: 'pending' as const, label: 'En attente / Réservation en cours' },
  { value: 'taken' as const, label: 'Déjà occupé' },
]

const SOURCE_EAU_OPTIONS = [
  { value: 'SONEB' as const, label: 'SONEB' },
  { value: 'Forage' as const, label: 'Forage' },
]

const ELECTRICITE_OPTIONS = [
  { value: 'SBEE_CARTE' as const, label: 'SBEE (carte prépayée)' },
  { value: 'SBEE_CONVENTIONNEL' as const, label: 'SBEE (conventionnel)' },
]

type PubliciteFormState = Omit<PubliciteDraft, 'banniere' | 'images' | 'thumbnail_index'> & {
  banniere: File | null
  images: File[]
  thumbnailIndex: number
}

function SecteurFields({
  form,
  onChange,
  universities,
  quartiers,
}: {
  form: AnnouncementDraft
  onChange: (patch: Partial<AnnouncementDraft>) => void
  universities: { id: number; nom: string }[]
  quartiers: { id: number; nom: string; arrondissement?: string | null }[]
}) {
  const [isCustomQuartier, setIsCustomQuartier] = useState(() => {
    if (!form.quartier) return false
    return quartiers.length > 0 && !quartiers.some((q) => q.nom.toLowerCase() === form.quartier.toLowerCase())
  })

  useEffect(() => {
    if (form.quartier && quartiers.length > 0) {
      const match = quartiers.some((q) => q.nom.toLowerCase() === form.quartier.toLowerCase())
      if (!match) {
        setIsCustomQuartier(true)
      }
    }
  }, [form.quartier, quartiers])

  return (
    <>
      <label className="field">
        <span>Université</span>
        <select
          value={form.universite_id != null ? String(form.universite_id) : ''}
          onChange={(event) => {
            const value = event.target.value
            onChange({ universite_id: value, quartier: '' })
          }}
        >
          <option value="" disabled>Choisir une université</option>
          {universities.map((u) => (
            <option key={u.id} value={u.id}>{u.nom}</option>
          ))}
        </select>
      </label>

      {isCustomQuartier || quartiers.length === 0 ? (
        <label className="field">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span>Quartier *</span>
            {quartiers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setIsCustomQuartier(false)
                  onChange({ quartier: quartiers[0]?.nom ?? '' })
                }}
                className="text-xs text-primary underline"
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--color-primary, #1a7bd9)' }}
              >
                ← Choisir dans la liste
              </button>
            )}
          </div>
          <input
            type="text"
            placeholder="Ex : Agla, Fidjrossè, Zogbadjè…"
            value={form.quartier}
            onChange={(event) => onChange({ quartier: event.target.value })}
            required
          />
        </label>
      ) : (
        <label className="field">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span>Quartier *</span>
            <button
              type="button"
              onClick={() => setIsCustomQuartier(true)}
              className="text-xs text-primary underline"
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'var(--color-primary, #1a7bd9)' }}
            >
              Autre quartier ?
            </button>
          </div>
          <select
            value={form.quartier}
            onChange={(event) => {
              const val = event.target.value
              if (val === '__AUTRE__') {
                setIsCustomQuartier(true)
                onChange({ quartier: '' })
              } else {
                onChange({ quartier: val })
              }
            }}
            disabled={!form.universite_id || quartiers.length === 0}
          >
            <option value="" disabled>
              {quartiers.length === 0 ? "Sélectionnez d'abord une université" : 'Choisir un quartier'}
            </option>
            {quartiers.map((quartier) => (
              <option key={quartier.id} value={quartier.nom}>
                {quartier.nom}
                {quartier.arrondissement ? ` · ${quartier.arrondissement}` : ''}
              </option>
            ))}
            <option value="__AUTRE__">✍️ Autre quartier (saisie libre)...</option>
          </select>
        </label>
      )}
    </>
  )
}

function buildInitialAnnouncementForm(role: AuthSession['user']['role'], universiteId?: number | string): AnnouncementDraft {
  return {
    titre: '',
    description: '',
    quartier: universiteId ? '' : QUARTIER_OPTIONS[0] ?? '',
    universite_id: universiteId ?? '',
    loyer: '',
    caution: '',
    source_eau: 'SONEB',
    type_electricite: 'SBEE_CARTE',
    lien_google_maps: '',
    type_annonce: role === 'demarcheur' ? 'CHAMBRE_VIDE' : 'PLACE_LIBRE_HOTE',
    type_chambre: ROOM_TYPE_OPTIONS[0]?.value ?? 'ENTREE_COUCHEE_ORDINAIRE',
    nombre_places: 1,
    statut_disponibilite: 'available',
    medias: [],
  }
}

function buildInitialPubliciteForm(): PubliciteFormState {
  return {
    titre_promo: '',
    prix: '',
    description: '',
    categorie: 'Informatique',
    lien_action: '',
    quartier_cible: '',
    banniere: null,
    images: [],
    thumbnailIndex: 0,
  }
}

export function PublishWorkspace({ session, onToast, onClose }: PublishWorkspaceProps) {
  const mediaInputId = useId()
  const bannerInputId = useId()
  const videoInputId = useId()

  const { dashboard, isLoading, error } = useDashboard(session.token)
  const defaultUniversiteId = session.user.profil?.universite_id ?? undefined
  const { universities } = useUniversites()
  const [announcementForm, setAnnouncementForm] = useState<AnnouncementDraft>(() =>
    buildInitialAnnouncementForm(session.user.role, defaultUniversiteId),
  )
  const { quartiers } = useQuartiers(
    undefined,
    announcementForm.universite_id || undefined,
  )
  const [publiciteForm, setPubliciteForm] = useState<PubliciteFormState>(buildInitialPubliciteForm)
  const [mediaPreviews, setMediaPreviews] = useState<{ file: File; url: string }[]>([])
  const [publicitePreviews, setPublicitePreviews] = useState<{ file: File; url: string }[]>([])
  const [draggedBoutiqueIndex, setDraggedBoutiqueIndex] = useState<number | null>(null)
  const [dragOverBoutiqueIndex, setDragOverBoutiqueIndex] = useState<number | null>(null)

  const [stepIndex, setStepIndex] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [portefeuille, setPortefeuille] = useState<Portefeuille | null>(null)
  const [transactions, setTransactions] = useState<TransactionCredit[]>([])
  const [forfaits, setForfaits] = useState<ForfaitPublication[]>([])
  const [creditsLoaded, setCreditsLoaded] = useState(false)

  // Déduplication stricte des packs pour garantir l'affichage unique de chaque forfait
  const uniqueForfaits = useMemo(() => {
    const seen = new Set<string>()
    return forfaits.filter((f) => {
      const key = (f.titre || '').trim().toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [forfaits])

  const isBoutique = session.user.role === 'boutique'
  const isDemarcheur = session.user.role === 'demarcheur'
  const isAdmin = session.user.role === 'admin'

  const isBinomeSearch = announcementForm.type_annonce === 'RECHERCHE_BINOME'
  const steps: readonly { id: string; label: string }[] = isBoutique
    ? PUBLICITE_STEPS
    : isBinomeSearch
      ? BINOME_STEPS
      : ANNOUNCEMENT_STEPS
  const currentStep = steps[Math.min(stepIndex, steps.length - 1)]

  const typeOptions = ANNOUNCEMENT_TYPE_OPTIONS[session.user.role] ?? ANNOUNCEMENT_TYPE_OPTIONS.etudiant

  /* Aperçus médias annonce */
  useEffect(() => {
    const urls = (announcementForm.medias ?? []).map((file) => ({ file, url: URL.createObjectURL(file) }))
    setMediaPreviews(urls)
    return () => {
      urls.forEach((item) => URL.revokeObjectURL(item.url))
    }
  }, [announcementForm.medias])

  /* Aperçu vidéo de la chambre */
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoPreview, setVideoPreview] = useState<string | null>(null)

  useEffect(() => {
    if (!videoFile) {
      setVideoPreview(null)
      return
    }
    const url = URL.createObjectURL(videoFile)
    setVideoPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [videoFile])

  function handleVideoSelected(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.includes('mp4') && !file.name.toLowerCase().endsWith('.mp4')) {
      onToast({ tone: 'error', title: 'Format non supporté', message: 'Veuillez sélectionner un fichier vidéo au format MP4.' })
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      onToast({ tone: 'error', title: 'Fichier trop lourd', message: 'La vidéo ne doit pas dépasser 50 Mo.' })
      return
    }
    setVideoFile(file)
  }

  function removeVideo() {
    setVideoFile(null)
  }


  /* Aperçus photos article boutique */
  useEffect(() => {
    const urls = (publiciteForm.images ?? []).map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }))
    setPublicitePreviews(urls)
    return () => {
      urls.forEach((item) => URL.revokeObjectURL(item.url))
    }
  }, [publiciteForm.images])

  /* Chargement du solde de crédits (démarcheur) sur la page récap */
  useEffect(() => {
    if (!isDemarcheur || currentStep?.id !== 'recap' || creditsLoaded) return
    let cancelled = false

    Promise.allSettled([fetchPortefeuille(session.token), fetchForfaits(session.token)]).then(([portefeuilleResult, forfaitsResult]) => {
      if (cancelled) return
      if (portefeuilleResult.status === 'fulfilled') {
        setPortefeuille(portefeuilleResult.value.portefeuille)
        setTransactions(portefeuilleResult.value.transactions ?? [])
      }
      if (forfaitsResult.status === 'fulfilled') {
        const raw = forfaitsResult.value.data ?? []
        const seen = new Set<string>()
        const unique = raw.filter((f) => {
          const key = (f.titre || '').trim().toLowerCase()
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
        setForfaits(unique)
      }
      setCreditsLoaded(true)
    })

    return () => {
      cancelled = true
    }
  }, [isDemarcheur, currentStep?.id, creditsLoaded, session.token])

  const setA = (patch: Partial<AnnouncementDraft>) => setAnnouncementForm((current) => ({ ...current, ...patch }))
  const setP = (patch: Partial<PubliciteFormState>) => setPubliciteForm((current) => ({ ...current, ...patch }))

  function handleBack() {
    onClose()
  }

  /* ─── Médias ──────────────────────────────────────── */

  async function handleFilesSelected(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files?.length) return
    const compressed = await compressImages(Array.from(files))
    setA({ medias: [...(announcementForm.medias ?? []), ...compressed] })
  }

  function removeFile(indexToRemove: number) {
    setA({ medias: (announcementForm.medias ?? []).filter((_, index) => index !== indexToRemove) })
  }

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  function reorderFiles(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return
    const currentMedias = [...(announcementForm.medias ?? [])]
    if (fromIndex < 0 || fromIndex >= currentMedias.length || toIndex < 0 || toIndex >= currentMedias.length) return
    const [movedItem] = currentMedias.splice(fromIndex, 1)
    currentMedias.splice(toIndex, 0, movedItem)
    setA({ medias: currentMedias })
  }

  function setPrimaryFile(indexToPrimary: number) {
    if (indexToPrimary === 0) return
    const currentMedias = [...(announcementForm.medias ?? [])]
    if (indexToPrimary < 0 || indexToPrimary >= currentMedias.length) return
    const [movedItem] = currentMedias.splice(indexToPrimary, 1)
    currentMedias.unshift(movedItem)
    setA({ medias: currentMedias })
    onToast({ tone: 'info', title: 'Photo principale', message: 'Cette photo a été définie comme photo principale.' })
  }

  /* ─── Gestion des images pour Boutique ───────────────── */

  async function handlePubliciteImagesSelected(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files?.length) return
    const compressed = await compressImages(Array.from(files))
    const updatedImages = [...(publiciteForm.images ?? []), ...compressed]
    setP({
      images: updatedImages,
      banniere: updatedImages[publiciteForm.thumbnailIndex] ?? updatedImages[0] ?? null,
    })
    event.target.value = ''
  }

  function removePubliciteImage(indexToRemove: number) {
    const nextImages = (publiciteForm.images ?? []).filter((_, index) => index !== indexToRemove)
    let nextThumb = publiciteForm.thumbnailIndex
    if (indexToRemove === publiciteForm.thumbnailIndex) {
      nextThumb = 0
    } else if (indexToRemove < publiciteForm.thumbnailIndex) {
      nextThumb = Math.max(0, publiciteForm.thumbnailIndex - 1)
    }
    if (nextThumb >= nextImages.length) {
      nextThumb = Math.max(0, nextImages.length - 1)
    }
    setP({
      images: nextImages,
      thumbnailIndex: nextThumb,
      banniere: nextImages[nextThumb] ?? null,
    })
  }

  function setPubliciteThumbnail(index: number) {
    if (index < 0 || index >= publiciteForm.images.length) return
    setP({
      thumbnailIndex: index,
      banniere: publiciteForm.images[index],
    })
    onToast({
      tone: 'info',
      title: 'Miniature définie',
      message: 'Cette photo servira de miniature principale pour vos publicités et vitrines.',
    })
  }

  function reorderPubliciteImages(fromIndex: number, toIndex: number) {
    if (fromIndex === toIndex) return
    const list = [...(publiciteForm.images ?? [])]
    if (fromIndex < 0 || fromIndex >= list.length || toIndex < 0 || toIndex >= list.length) return
    const [moved] = list.splice(fromIndex, 1)
    list.splice(toIndex, 0, moved)

    let newThumbIndex = publiciteForm.thumbnailIndex
    if (publiciteForm.thumbnailIndex === fromIndex) {
      newThumbIndex = toIndex
    } else if (fromIndex < publiciteForm.thumbnailIndex && toIndex >= publiciteForm.thumbnailIndex) {
      newThumbIndex--
    } else if (fromIndex > publiciteForm.thumbnailIndex && toIndex <= publiciteForm.thumbnailIndex) {
      newThumbIndex++
    }

    setP({
      images: list,
      thumbnailIndex: newThumbIndex,
      banniere: list[newThumbIndex] ?? null,
    })
  }

  /* ─── Validation par étape ─────────────────────────── */

  function validateStep(): boolean {
    if (isBoutique) {
      if (currentStep?.id === 'infos' && !publiciteForm.titre_promo.trim()) {
        onToast({ tone: 'error', title: 'Titre requis', message: "Indiquez un nom ou titre pour votre article." })
        return false
      }
      if (currentStep?.id === 'medias' && (!publiciteForm.images || publiciteForm.images.length === 0)) {
        onToast({ tone: 'error', title: 'Photos requises', message: "Veuillez téléverser au moins une photo pour votre article." })
        return false
      }
      return true
    }

    if (currentStep?.id === 'infos') {
      if (!announcementForm.titre.trim()) {
        onToast({ tone: 'error', title: 'Titre requis', message: 'Veuillez renseigner un titre clair pour votre annonce.' })
        return false
      }
      if (!announcementForm.loyer.trim()) {
        onToast({ tone: 'error', title: 'Loyer requis', message: 'Indiquez le montant du loyer mensuel.' })
        return false
      }
      if (announcementForm.description && announcementForm.description.trim().length > 2000) {
        onToast({ tone: 'error', title: 'Description trop longue', message: 'Limitez votre description à 2000 caractères.' })
        return false
      }
      if (!isBinomeSearch && !announcementForm.caution.trim()) {
        onToast({ tone: 'error', title: 'Caution requise', message: 'Indiquez le montant de la caution (0 si aucune).' })
        return false
      }
      if (!isBinomeSearch && (Number.isNaN(Number(announcementForm.caution)) || Number(announcementForm.caution) < 0)) {
        onToast({ tone: 'error', title: 'Caution invalide', message: 'La caution doit être un montant positif.' })
        return false
      }
      if (Number.isNaN(Number(announcementForm.loyer)) || Number(announcementForm.loyer) < 0) {
        onToast({ tone: 'error', title: 'Loyer invalide', message: 'Le loyer doit être un montant positif.' })
        return false
      }
      if (isBinomeSearch) {
        if (!announcementForm.universite_id) {
          onToast({ tone: 'error', title: 'Université requise', message: 'Sélectionnez le campus recherché.' })
          return false
        }
        if (!announcementForm.quartier.trim()) {
          onToast({ tone: 'error', title: 'Quartier requis', message: 'Sélectionnez le quartier recherché.' })
          return false
        }
      }
    }

    if (currentStep?.id === 'medias' && (announcementForm.medias ?? []).length === 0) {
      if (announcementForm.type_annonce !== 'RECHERCHE_BINOME') {
        onToast({ tone: 'error', title: 'Photo requise', message: 'Ajoutez au moins une photo pour votre annonce.' })
        return false
      }
    }

    if (currentStep?.id === 'localisation') {
      if (!announcementForm.universite_id) {
        onToast({ tone: 'error', title: 'Université requise', message: 'Sélectionnez votre université.' })
        return false
      }
      if (!announcementForm.quartier.trim()) {
        onToast({ tone: 'error', title: 'Quartier requis', message: 'Sélectionnez le quartier du logement.' })
        return false
      }
    }

    return true
  }

  function goToNextStep() {
    if (!validateStep()) return
    setStepIndex((index) => Math.min(index + 1, steps.length - 1))
  }

  function goToPreviousStep() {
    setStepIndex((index) => Math.max(index - 1, 0))
  }

  const { settings } = usePlatformSettings()

  /* ─── Achat de crédit sur la page récap ───────────── */

  async function handleAchatForfait(forfait: ForfaitPublication) {
    try {
      const transactionId = await requestKkiapayPayment({
        amount: forfait.prix,
        fullname: `${session.user.prenoms} ${session.user.name}`.trim(),
        email: session.user.email,
        phone: session.user.telephone,
        key: settings.kkiapay_public_key,
        sandbox: settings.kkiapay_sandbox,
      })

      const res = await acheterPack(session.token, forfait.id, transactionId, 'kkiapay')

      const response = await fetchPortefeuille(session.token)
      setPortefeuille(response.portefeuille)
      setTransactions(response.transactions ?? [])

      const restants = (res as any)?.portefeuille?.credits_restants ?? response.portefeuille?.credits_restants
      onToast({
        tone: 'success',
        title: 'Pack activé avec succès',
        message: `+${forfait.nombre_publications} crédits ajoutés. Solde disponible : ${restants} crédits.`,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Le paiement a échoué.'
      onToast({
        tone: message === 'Paiement annulé.' ? 'info' : 'error',
        title: message === 'Paiement annulé.' ? 'Paiement annulé' : 'Erreur de paiement',
        message,
      })
    }
  }

  /* ─── Soumission finale ───────────────────────────── */

  async function handleAnnouncementSubmit() {
    if (!announcementForm.titre.trim() || !announcementForm.loyer) {
      onToast({ tone: 'error', title: 'Formulaire incomplet', message: 'Titre et loyer sont obligatoires.' })
      return
    }

    setIsSubmitting(true)
    try {
      const finalType = isDemarcheur ? 'CHAMBRE_VIDE' : announcementForm.type_annonce
      const submissionMedias = [...(announcementForm.medias ?? [])]
      if (videoFile && !isBinomeSearch) {
        submissionMedias.push(videoFile)
      }

      await createAnnouncement(session.token, {
        ...announcementForm,
        medias: submissionMedias,
        type_annonce: finalType,
        caution: finalType === 'RECHERCHE_BINOME' ? '0' : announcementForm.caution,
        nombre_places:
          finalType === 'PLACE_LIBRE_HOTE'
            ? Math.max(1, Number(announcementForm.nombre_places) || 1)
            : undefined,
      })
      onToast({
        tone: 'success',
        title: 'Annonce publiée avec succès !',
        message: 'Votre annonce est désormais en ligne et visible par tous les étudiants.',
      })
      window.location.hash = '#' + getDashboardPath(session.user.role)
    } catch (err) {
      onToast({
        tone: 'error',
        title: 'Publication impossible',
        message: err instanceof Error ? err.message : "Erreur pendant la création de l'annonce.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handlePubliciteSubmit() {
    if (!publiciteForm.images || publiciteForm.images.length === 0) {
      onToast({ tone: 'error', title: 'Photos requises', message: "Veuillez téléverser au moins une photo pour votre article." })
      return
    }
    const safeThumbIndex = Math.min(publiciteForm.thumbnailIndex, publiciteForm.images.length - 1)
    const thumbnailFile = publiciteForm.images[safeThumbIndex] || publiciteForm.images[0]

    setIsSubmitting(true)
    try {
      await createPublicite(session.token, {
        ...publiciteForm,
        banniere: thumbnailFile,
        images: publiciteForm.images,
        thumbnail_index: safeThumbIndex,
      })
      onToast({
        tone: 'success',
        title: 'Article publié !',
        message: 'Votre article est maintenant en ligne avec sa miniature et sa galerie de photos.',
      })
      window.location.hash = '#' + getDashboardPath(session.user.role)
    } catch (err) {
      onToast({
        tone: 'error',
        title: 'Erreur de publication',
        message: err instanceof Error ? err.message : "Erreur pendant la publication de l'article.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  /* ─── Écrans de garde ─────────────────────────────── */

  if (isLoading) {
    return (
      <div className="app-state">
        <div className="app-spinner" />
        <p>Chargement du formulaire de publication…</p>
      </div>
    )
  }

  if (error && !dashboard) {
    return (
      <div className="app-state">
        <AlertCircle size={40} style={{ color: 'var(--accent-red)' }} />
        <p className="app-state__title">Impossible de charger la page</p>
        <p>{error}</p>
        <button type="button" className="button button--secondary mt-3" onClick={handleBack}>
          <ArrowLeft size={16} />
          Retour au tableau de bord
        </button>
      </div>
    )
  }

  const canPublish = isAdmin || (dashboard?.verification.can_publish ?? false)
  if (!canPublish) {
    return (
      <div className="app-panel" style={{ maxWidth: 720, margin: '0 auto', padding: '40px 28px', textAlign: 'center' }}>
        <span
          className="d-inline-grid mb-4"
          style={{ width: 72, height: 72, borderRadius: 20, background: '#fff1f2', color: '#e11d48', placeItems: 'center' }}
        >
          <Lock size={32} />
        </span>
        <span className="app-badge app-badge--danger mb-3 d-inline-block">Accès restreint</span>
        <h2 className="h4 fw-bold mb-3">Validation d'identité requise</h2>
        <p style={{ color: 'var(--muted)', maxWidth: 520, margin: '0 auto 24px' }}>
          Pour protéger les étudiants contre les fausses annonces, votre compte doit être validé avec une pièce
          d'identité avant de pouvoir publier.
        </p>

        {dashboard?.verification.commentaire_admin && (
          <div className="app-panel app-panel--muted mb-4" style={{ maxWidth: 460, margin: '0 auto 24px', textAlign: 'left' }}>
            <span className="app-badge app-badge--muted mb-2 d-inline-block">Message de la modération</span>
            <p className="mb-0" style={{ fontSize: '0.88rem' }}>{dashboard.verification.commentaire_admin}</p>
          </div>
        )}

        <div className="d-flex gap-3 justify-content-center flex-wrap">
          <a href={getKycVerificationUrl(session.user.role)} className="button button--primary">
            <ShieldCheck size={16} />
            Déposer mes documents d'identité
          </a>
          <button type="button" className="button button--neutral" onClick={handleBack}>
            <ArrowLeft size={16} />
            Retour au tableau de bord
          </button>
        </div>
      </div>
    )
  }

  /* ─── Rendu principal ─────────────────────────────── */

  const badgeIcon = isBoutique ? <Megaphone size={14} /> : isDemarcheur ? <Building2 size={14} /> : <Users size={14} />

  return (
    <div className="pb-4">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <button type="button" className="button button--neutral" onClick={handleBack}>
          <ArrowLeft size={16} />
          Retour
        </button>
        <span className="app-badge app-badge--success d-inline-flex align-items-center gap-2">
          {badgeIcon}
          {isBoutique ? 'Espace Boutique' : isDemarcheur ? 'Espace Démarcheur' : 'Espace Étudiant'}
        </span>
      </div>

      <div className="mb-4">
        <h1 className="h3 fw-bold mb-2">
          {isBoutique
            ? 'Publier un article boutique'
            : isDemarcheur
              ? 'Publier une chambre vide'
              : 'Déposer une annonce de colocation'}
        </h1>
        <p className="mb-0" style={{ color: 'var(--muted)', maxWidth: 640 }}>
          {isBoutique
            ? "Mettez en avant vos produits auprès des milliers d'étudiants et riverains des campus universitaires du Bénin."
            : 'Renseignez des détails précis et des photos nettes pour trouver un locataire sérieux en quelques heures.'}
        </p>
      </div>

      {/* Barre d'étapes */}
      <ol className="d-flex flex-wrap gap-2 list-unstyled mb-4 p-0">
        {steps.map((step, index) => {
          const isActive = index === stepIndex
          const isDone = index < stepIndex
          return (
            <li
              key={step.id}
              className="d-flex align-items-center gap-2 px-3 py-2"
              style={{
                borderRadius: 999,
                border: '1px solid ' + (isActive || isDone ? 'rgba(30, 144, 255,0.45)' : 'var(--border)'),
                background: isActive ? 'var(--primary-pale)' : '#fff',
                fontSize: '0.8rem',
                fontWeight: 700,
                color: isActive || isDone ? 'var(--text)' : 'var(--muted)',
              }}
            >
              <span
                className="d-inline-grid"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  placeItems: 'center',
                  background: isDone ? 'var(--primary)' : isActive ? '#fff' : '#f0f0f0',
                  color: isDone ? '#fff' : 'var(--muted)',
                  fontSize: '0.7rem',
                }}
              >
                {isDone ? <Check size={12} /> : index + 1}
              </span>
              {step.label}
            </li>
          )
        })}
      </ol>

      <form
        className="publish-form"
        onSubmit={(event) => {
          event.preventDefault()
          if (currentStep?.id !== 'recap') {
            goToNextStep()
            return
          }
          if (isBoutique) {
            handlePubliciteSubmit()
          } else {
            handleAnnouncementSubmit()
          }
        }}
      >
        {/* ── Étape : type d'annonce ── */}
        {currentStep?.id === 'type' && (
          <>
            <div className="publish-form__header">
              <h2 className="publish-form__section-title">Que souhaitez-vous publier ?</h2>
              <p className="publish-form__intro">
                Choisissez le type d'annonce qui correspond à votre situation. Vous pourrez modifier ces informations
                avant la soumission finale.
              </p>
            </div>

            <div className="chip-grid mt-3">
              {typeOptions.map((option) => {
                const isActive = announcementForm.type_annonce === option.value
                return (
                  <button
                    key={option.value}
                    type="button"
                    className={'button ' + (isActive ? 'button--primary' : 'button--secondary')}
                    data-active={isActive}
                    onClick={() =>
                      setA({
                        type_annonce: option.value,
                        ...(option.value === 'RECHERCHE_BINOME' ? { caution: '0', statut_disponibilite: 'available' } : {}),
                      })
                    }
                  >
                    {isActive && <Check size={14} />}
                    {option.label}
                  </button>
                )
              })}
            </div>

            <p className="publish-form__hint mt-3">
              {typeOptions.find((option) => option.value === announcementForm.type_annonce)?.desc}
            </p>
          </>
        )}

        {/* ── Étape : informations ── */}
        {currentStep?.id === 'infos' && !isBoutique && (
          <>
            <div className="publish-form__header">
              <h2 className="publish-form__section-title">Informations de l'annonce</h2>
              <p className="publish-form__intro">
                Décrivez clairement le logement et les conditions pour attirer des locataires sérieux.
              </p>
            </div>

            <div className="publish-form__section">
              <div className="publish-form__grid">
                <label className="field field--full">
                  <span>Titre de l'annonce</span>
                  <input
                    value={announcementForm.titre}
                    placeholder="Ex : Chambre salon sanitaire proche campus"
                    onChange={(event) => setA({ titre: event.target.value })}
                  />
                </label>

                <label className="field field--full">
                  <span>Description (optionnelle)</span>
                  <textarea
                    value={announcementForm.description}
                    placeholder="Présentez le logement, les équipements, les règles de la colocation… (facultatif)"
                    onChange={(event) => setA({ description: event.target.value })}
                  />
                </label>

                {isBinomeSearch && (
                  <div className="field field--full">
                    <span>Secteur recherché</span>
                    <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                      Indiquez le campus et le quartier où vous souhaitez trouver un binôme.
                    </p>
                  </div>
                )}

                {isBinomeSearch && (
                  <SecteurFields
                    form={announcementForm}
                    onChange={setA}
                    universities={universities}
                    quartiers={quartiers}
                  />
                )}

                <label className="field">
                  <span>Type de chambre</span>
                  <select value={announcementForm.type_chambre} onChange={(event) => setA({ type_chambre: event.target.value })}>
                    {ROOM_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                {!isBinomeSearch && (
                  <label className="field">
                    <span>Statut de disponibilité</span>
                    <select
                      value={announcementForm.statut_disponibilite}
                      onChange={(event) => setA({ statut_disponibilite: event.target.value as AnnouncementDraft['statut_disponibilite'] })}
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="field">
                  <span>{isBinomeSearch ? 'Budget loyer mensuel (FCFA)' : 'Loyer mensuel (FCFA)'}</span>
                  <input
                    type="number"
                    min={0}
                    value={announcementForm.loyer}
                    placeholder="Ex : 25000"
                    onChange={(event) => setA({ loyer: event.target.value })}
                  />
                </label>

                {!isBinomeSearch && (
                  <label className="field">
                    <span>Caution (FCFA)</span>
                    <input
                      type="number"
                      min={0}
                      value={announcementForm.caution}
                      placeholder="Ex : 10000"
                      onChange={(event) => setA({ caution: event.target.value })}
                    />
                  </label>
                )}

                {announcementForm.type_annonce === 'PLACE_LIBRE_HOTE' && (
                  <label className="field">
                    <span>Nombre de places</span>
                    <input
                      type="number"
                      min={1}
                      value={announcementForm.nombre_places ?? 1}
                      onChange={(event) => setA({ nombre_places: event.target.value })}
                    />
                  </label>
                )}
              </div>
            </div>
          </>
        )}

        {currentStep?.id === 'infos' && isBoutique && (
          <>
            <div className="publish-form__header">
              <h2 className="publish-form__section-title">Fiche article & informations</h2>
              <p className="publish-form__intro">
                Renseignez les détails de votre produit ou offre pour les étudiants et riverains des campus.
              </p>
            </div>

            <div className="publish-form__section">
              <div className="publish-form__grid">
                <label className="field field--full">
                  <span>Nom de l'article / Titre de l'offre *</span>
                  <input
                    value={publiciteForm.titre_promo}
                    placeholder="Ex : MacBook Pro M3 Max 36GB - Config Pro"
                    required
                    onChange={(event) => setP({ titre_promo: event.target.value })}
                  />
                </label>

                <label className="field">
                  <span>Catégorie du produit *</span>
                  <select
                    value={publiciteForm.categorie || 'Informatique'}
                    onChange={(event) => setP({ categorie: event.target.value })}
                  >
                    <option value="Informatique">Informatique</option>
                    <option value="Meubles & Literie">Meubles & Literie</option>
                    <option value="Électronique & Réseau">Électronique & Réseau</option>
                    <option value="Bureautique">Bureautique</option>
                    <option value="Électroménager">Électroménager</option>
                    <option value="Accessoires">Accessoires</option>
                    <option value="Services & Autres">Services & Autres</option>
                  </select>
                </label>

                <label className="field">
                  <span>Prix indicatif (FCFA)</span>
                  <input
                    type="number"
                    min="0"
                    value={publiciteForm.prix ?? ''}
                    placeholder="Ex : 45000"
                    onChange={(event) => setP({ prix: event.target.value })}
                  />
                </label>

                <label className="field">
                  <span>Zone ciblée / Quartier de disponibilité</span>
                  <select
                    value={publiciteForm.quartier_cible || ''}
                    onChange={(event) => setP({ quartier_cible: event.target.value })}
                  >
                    <option value="">Tous les campus (National)</option>
                    {quartiers.map((q) => (
                      <option key={q.id} value={q.nom}>
                        {q.nom}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Lien externe ou site web (optionnel)</span>
                  <input
                    value={publiciteForm.lien_action || ''}
                    placeholder="Ex : https://maboutique.bj/produit"
                    onChange={(event) => setP({ lien_action: event.target.value })}
                  />
                </label>

                <label className="field field--full">
                  <span>Description du produit & caractéristiques</span>
                  <textarea
                    rows={4}
                    value={publiciteForm.description || ''}
                    placeholder="Décrivez l'état, les caractéristiques techniques, les garanties et les modalités de livraison..."
                    onChange={(event) => setP({ description: event.target.value })}
                  />
                </label>
              </div>
            </div>
          </>
        )}

        {/* ── Étape : médias ── */}
        {currentStep?.id === 'medias' && !isBoutique && (
          <>
            <div className="publish-form__header">
              <h2 className="publish-form__section-title">Photos du logement</h2>
              <p className="publish-form__intro">
                Ajoutez des photos nettes et récentes. Les annonces avec plusieurs images reçoivent plus de
                demandes.
              </p>
            </div>

            <div className="publish-form__section">
              <label className="field">
                <span>Ajouter des photos</span>
                <label
                  htmlFor={mediaInputId}
                  className="d-flex flex-column align-items-center justify-content-center gap-2 text-center"
                  style={{
                    border: '2px dashed var(--border)',
                    borderRadius: 18,
                    padding: '28px 18px',
                    cursor: 'pointer',
                    color: 'var(--muted)',
                  }}
                >
                  <UploadCloud size={28} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>
                    Cliquez pour sélectionner vos photos
                  </span>
                  <span style={{ fontSize: '0.78rem' }}>JPG, PNG ou WEBP — 5 photos maximum</span>
                  <input
                    id={mediaInputId}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    style={{ display: 'none' }}
                    onChange={handleFilesSelected}
                  />
                </label>
              </label>

              {mediaPreviews.length > 0 && (
                <>
                  <div className="d-flex align-items-center justify-content-between mt-3 mb-1 px-1">
                    <span style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <GripVertical size={14} />
                      Glissez-déposez les photos pour modifier leur ordre.
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      {mediaPreviews.length} / 5 photos
                    </span>
                  </div>

                  <div className="row g-3 mt-0">
                    {mediaPreviews.map((preview, index) => {
                      const isDragging = draggedIndex === index
                      const isDragOver = dragOverIndex === index

                      return (
                        <div
                          key={preview.url}
                          className="col-6 col-md-4 col-lg-3"
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.effectAllowed = 'move'
                            setDraggedIndex(index)
                          }}
                          onDragOver={(e) => {
                            e.preventDefault()
                            e.dataTransfer.dropEffect = 'move'
                            if (dragOverIndex !== index) {
                              setDragOverIndex(index)
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverIndex === index) {
                              setDragOverIndex(null)
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault()
                            if (draggedIndex !== null && draggedIndex !== index) {
                              reorderFiles(draggedIndex, index)
                            }
                            setDraggedIndex(null)
                            setDragOverIndex(null)
                          }}
                          onDragEnd={() => {
                            setDraggedIndex(null)
                            setDragOverIndex(null)
                          }}
                        >
                          <div
                            className="position-relative"
                            style={{
                              borderRadius: 14,
                              overflow: 'hidden',
                              border: isDragOver ? '2px solid #2563EB' : '1px solid var(--border)',
                              boxShadow: isDragOver ? '0 0 14px rgba(37,99,235,0.35)' : undefined,
                              opacity: isDragging ? 0.35 : 1,
                              transform: isDragging ? 'scale(0.96)' : undefined,
                              transition: 'all 0.18s ease',
                              cursor: isDragging ? 'grabbing' : 'grab',
                            }}
                          >
                            <img
                              src={preview.url}
                              alt={`Aperçu ${index + 1}`}
                              style={{ width: '100%', height: 125, objectFit: 'cover', display: 'block', pointerEvents: 'none' }}
                            />

                            {/* Poignée de déplacement */}
                            <span
                              style={{
                                position: 'absolute',
                                top: 6,
                                left: 6,
                                width: 26,
                                height: 26,
                                borderRadius: '50%',
                                background: 'rgba(15,23,42,0.65)',
                                color: '#fff',
                                display: 'grid',
                                placeItems: 'center',
                                pointerEvents: 'none',
                              }}
                              title="Glisser pour déplacer"
                            >
                              <GripVertical size={13} />
                            </span>

                            {/* Bouton de suppression */}
                            <button
                              type="button"
                              className="position-absolute d-inline-grid"
                              onClick={(e) => {
                                e.stopPropagation()
                                removeFile(index)
                              }}
                              aria-label={`Supprimer la photo ${index + 1}`}
                              style={{
                                top: 6,
                                right: 6,
                                width: 26,
                                height: 26,
                                borderRadius: '50%',
                                border: 'none',
                                background: 'rgba(15,23,42,0.7)',
                                color: '#fff',
                                placeItems: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={13} />
                            </button>

                            {/* Badge photo principale ou bouton pour la définir */}
                            {index === 0 ? (
                              <span
                                className="position-absolute"
                                style={{
                                  bottom: 6,
                                  left: 6,
                                  background: '#15803D',
                                  color: '#fff',
                                  borderRadius: 8,
                                  padding: '3px 8px',
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                                }}
                              >
                                <Star size={11} fill="currentColor" />
                                Photo principale
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setPrimaryFile(index)
                                }}
                                title="Définir comme photo principale"
                                style={{
                                  position: 'absolute',
                                  bottom: 6,
                                  left: 6,
                                  background: 'rgba(15,23,42,0.75)',
                                  color: '#fff',
                                  border: '1px solid rgba(255,255,255,0.25)',
                                  borderRadius: 8,
                                  padding: '3px 8px',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  cursor: 'pointer',
                                  backdropFilter: 'blur(4px)',
                                  transition: 'background 0.15s ease',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = '#15803D'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = 'rgba(15,23,42,0.75)'
                                }}
                              >
                                <Star size={11} />
                                Mettre en principale
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Vidéo de la chambre (Démarcheur et Étudiant avec chambre uniquement) */}
            {!isBinomeSearch && (
              <div className="publish-form__section mt-4">
                <label className="field">
                  <span>Vidéo de la chambre (optionnel)</span>
                  <label
                    htmlFor={videoInputId}
                    className="d-flex flex-column align-items-center justify-content-center gap-2 text-center"
                    style={{
                      border: '2px dashed var(--border)',
                      borderRadius: 18,
                      padding: '24px 18px',
                      cursor: 'pointer',
                      color: 'var(--muted)',
                    }}
                  >
                    <Video size={28} style={{ color: 'var(--primary)' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>
                      {videoFile ? videoFile.name : 'Cliquez pour sélectionner une vidéo de visite'}
                    </span>
                    <span style={{ fontSize: '0.78rem' }}>Format MP4 — 1 vidéo max (50 Mo maximum)</span>
                    <input
                      id={videoInputId}
                      type="file"
                      accept="video/mp4"
                      style={{ display: 'none' }}
                      onChange={handleVideoSelected}
                    />
                  </label>
                </label>

                {videoPreview && (
                  <div className="position-relative mt-3" style={{ maxWidth: 420, borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)' }}>
                    <video controls style={{ width: '100%', height: 'auto', display: 'block' }}>
                      <source src={videoPreview} type="video/mp4" />
                      Votre navigateur ne prend pas en charge la lecture vidéo.
                    </video>
                    <button
                      type="button"
                      className="position-absolute d-inline-grid"
                      onClick={removeVideo}
                      aria-label="Supprimer la vidéo"
                      style={{
                        top: 8,
                        right: 8,
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        border: 'none',
                        background: 'rgba(15,23,42,0.75)',
                        color: '#fff',
                        placeItems: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {currentStep?.id === 'medias' && isBoutique && (
          <>
            <div className="publish-form__header">
              <h2 className="publish-form__section-title">Images de l'article</h2>
              <p className="publish-form__intro">
                Téléversez une ou plusieurs photos de votre article. Vous pouvez déplacer les images pour organiser leur ordre et choisir la photo qui servira de miniature pour la publicité sur la plateforme.
              </p>
            </div>

            <div className="publish-form__section">
              <label className="field">
                <span>Ajouter des photos de l'article *</span>
                <label
                  htmlFor={bannerInputId}
                  className="d-flex flex-column align-items-center justify-content-center gap-2 text-center"
                  style={{
                    border: '2px dashed var(--border)',
                    borderRadius: 18,
                    padding: '28px 18px',
                    cursor: 'pointer',
                    color: 'var(--muted)',
                  }}
                >
                  <Camera size={28} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>
                    Sélectionnez les images de l'article
                  </span>
                  <span style={{ fontSize: '0.78rem' }}>JPG, PNG ou WEBP — Vous pouvez sélectionner plusieurs fichiers</span>
                  <input
                    id={bannerInputId}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    style={{ display: 'none' }}
                    onChange={handlePubliciteImagesSelected}
                  />
                </label>
              </label>

              {publicitePreviews.length > 0 && (
                <>
                  <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-4 mb-3">
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>
                      Photos ajoutées ({publicitePreviews.length})
                    </span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                      💡 Glissez-déposez ou utilisez les flèches pour changer l'ordre. L'image <strong>Miniature</strong> est diffusée sur les pubs.
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
                      gap: 12,
                    }}
                  >
                    {publicitePreviews.map((preview, index) => {
                      const isMiniature = index === publiciteForm.thumbnailIndex
                      const isDragging = draggedBoutiqueIndex === index
                      const isDragOver = dragOverBoutiqueIndex === index

                      return (
                        <div
                          key={`${preview.file.name}-${index}`}
                          draggable
                          onDragStart={() => setDraggedBoutiqueIndex(index)}
                          onDragOver={(e) => {
                            e.preventDefault()
                            if (dragOverBoutiqueIndex !== index) {
                              setDragOverBoutiqueIndex(index)
                            }
                          }}
                          onDragLeave={() => {
                            if (dragOverBoutiqueIndex === index) {
                              setDragOverBoutiqueIndex(null)
                            }
                          }}
                          onDrop={(e) => {
                            e.preventDefault()
                            if (draggedBoutiqueIndex !== null && draggedBoutiqueIndex !== index) {
                              reorderPubliciteImages(draggedBoutiqueIndex, index)
                            }
                            setDraggedBoutiqueIndex(null)
                            setDragOverBoutiqueIndex(null)
                          }}
                          onDragEnd={() => {
                            setDraggedBoutiqueIndex(null)
                            setDragOverBoutiqueIndex(null)
                          }}
                        >
                          <div
                            className="position-relative"
                            style={{
                              borderRadius: 14,
                              overflow: 'hidden',
                              border: isDragOver
                                ? '2px solid #2563EB'
                                : isMiniature
                                  ? '2px solid #16A34A'
                                  : '1px solid var(--border)',
                              boxShadow: isDragOver
                                ? '0 0 14px rgba(37,99,235,0.35)'
                                : isMiniature
                                  ? '0 0 10px rgba(22,163,74,0.25)'
                                  : undefined,
                              opacity: isDragging ? 0.4 : 1,
                              transform: isDragging ? 'scale(0.96)' : undefined,
                              transition: 'all 0.18s ease',
                              cursor: isDragging ? 'grabbing' : 'grab',
                            }}
                          >
                            <img
                              src={preview.url}
                              alt={`Photo ${index + 1}`}
                              style={{
                                width: '100%',
                                height: 135,
                                objectFit: 'cover',
                                display: 'block',
                                pointerEvents: 'none',
                              }}
                            />

                            {/* Poignée de déplacement */}
                            <span
                              style={{
                                position: 'absolute',
                                top: 6,
                                left: 6,
                                width: 24,
                                height: 24,
                                borderRadius: '50%',
                                background: 'rgba(15,23,42,0.65)',
                                color: '#fff',
                                display: 'grid',
                                placeItems: 'center',
                                pointerEvents: 'none',
                              }}
                              title="Glisser pour déplacer"
                            >
                              <GripVertical size={13} />
                            </span>

                            {/* Boutons d'ordonnancement gauche/droite pour mobile & clics */}
                            <div style={{ position: 'absolute', top: 6, left: 34, display: 'flex', gap: 4 }}>
                              {index > 0 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    reorderPubliciteImages(index, index - 1)
                                  }}
                                  title="Déplacer vers la gauche"
                                  style={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: '50%',
                                    border: 'none',
                                    background: 'rgba(15,23,42,0.7)',
                                    color: '#fff',
                                    display: 'grid',
                                    placeItems: 'center',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <ChevronLeft size={13} />
                                </button>
                              )}
                              {index < publicitePreviews.length - 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    reorderPubliciteImages(index, index + 1)
                                  }}
                                  title="Déplacer vers la droite"
                                  style={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: '50%',
                                    border: 'none',
                                    background: 'rgba(15,23,42,0.7)',
                                    color: '#fff',
                                    display: 'grid',
                                    placeItems: 'center',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <ChevronRight size={13} />
                                </button>
                              )}
                            </div>

                            {/* Bouton de suppression */}
                            <button
                              type="button"
                              className="position-absolute d-inline-grid"
                              onClick={(e) => {
                                e.stopPropagation()
                                removePubliciteImage(index)
                              }}
                              aria-label={`Supprimer l'image ${index + 1}`}
                              style={{
                                top: 6,
                                right: 6,
                                width: 24,
                                height: 24,
                                borderRadius: '50%',
                                border: 'none',
                                background: 'rgba(239,68,68,0.85)',
                                color: '#fff',
                                placeItems: 'center',
                                cursor: 'pointer',
                              }}
                            >
                              <Trash2 size={13} />
                            </button>

                            {/* Badge miniature ou bouton pour la définir */}
                            {isMiniature ? (
                              <span
                                className="position-absolute"
                                style={{
                                  bottom: 6,
                                  left: 6,
                                  background: '#15803D',
                                  color: '#fff',
                                  borderRadius: 8,
                                  padding: '3px 8px',
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                                }}
                              >
                                <Star size={11} fill="currentColor" />
                                Miniature (Pubs & Index)
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setPubliciteThumbnail(index)
                                }}
                                title="Choisir cette photo comme miniature affichée sur l'index"
                                style={{
                                  position: 'absolute',
                                  bottom: 6,
                                  left: 6,
                                  background: 'rgba(15,23,42,0.75)',
                                  color: '#fff',
                                  border: '1px solid rgba(255,255,255,0.25)',
                                  borderRadius: 8,
                                  padding: '3px 8px',
                                  fontSize: '0.72rem',
                                  fontWeight: 600,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  cursor: 'pointer',
                                  backdropFilter: 'blur(4px)',
                                  transition: 'background 0.15s ease',
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = '#15803D'
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = 'rgba(15,23,42,0.75)'
                                }}
                              >
                                <Star size={11} />
                                Choisir comme miniature
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </>
        )}

        {/* ── Étape : localisation ── */}
        {currentStep?.id === 'localisation' && (
          <>
            <div className="publish-form__header">
              <h2 className="publish-form__section-title">Localisation et commodités</h2>
              <p className="publish-form__intro">
                Précisez le quartier et les équipements pour aider les étudiants à situer le logement.
              </p>
            </div>

            <div className="publish-form__section">
              <div className="publish-form__grid">
                <SecteurFields
                  form={announcementForm}
                  onChange={setA}
                  universities={universities}
                  quartiers={quartiers}
                />

                <label className="field">
                  <span>Source d'eau</span>
                  <select value={announcementForm.source_eau} onChange={(event) => setA({ source_eau: event.target.value as AnnouncementDraft['source_eau'] })}>
                    {SOURCE_EAU_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Type d'électricité</span>
                  <select
                    value={announcementForm.type_electricite}
                    onChange={(event) => setA({ type_electricite: event.target.value as AnnouncementDraft['type_electricite'] })}
                  >
                    {ELECTRICITE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Lien Google Maps</span>
                  <input
                    value={announcementForm.lien_google_maps}
                    placeholder="Ex : https://maps.app.goo.gl/…"
                    onChange={(event) => setA({ lien_google_maps: event.target.value })}
                  />
                </label>
              </div>
            </div>
          </>
        )}

        {/* ── Étape : récapitulatif ── */}
        {currentStep?.id === 'recap' && !isBoutique && (
          <>
            <div className="publish-form__header">
              <h2 className="publish-form__section-title">Récapitulatif de l'annonce</h2>
              <p className="publish-form__intro">
                Vérifiez les informations ci-dessous avant de publier définitivement.
              </p>
            </div>

            <div className="publish-form__section">
              <div className="app-panel app-panel--muted">
                <div className="row g-3">
                  <div className="col-md-6">
                    <span className="d-block fw-bold" style={{ fontSize: '0.95rem' }}>{announcementForm.titre || '—'}</span>
                    <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                      {formatRoomType(announcementForm.type_chambre)} · {announcementForm.quartier}
                    </span>
                  </div>
                  <div className="col-md-6 text-md-end">
                    <span className="d-block fw-bold" style={{ fontSize: '1.15rem' }}>
                      {announcementForm.loyer ? formatPrice(Number(announcementForm.loyer)) : '—'}
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>/mois</span>
                    </span>
                    {!isBinomeSearch && announcementForm.caution && (
                      <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                        Caution : {formatPrice(Number(announcementForm.caution))}
                      </span>
                    )}
                  </div>
                </div>

                {announcementForm.description && (
                  <p className="mt-3 mb-0" style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
                    {announcementForm.description}
                  </p>
                )}

                <div className="d-flex flex-wrap gap-2 mt-3">
                  <span className="app-badge app-badge--muted">{announcementForm.type_annonce.replace(/_/g, ' ')}</span>
                  {isBinomeSearch ? (
                    <>
                      <span className="app-badge app-badge--muted">Secteur : {announcementForm.quartier || '—'}</span>
                      <span className="app-badge app-badge--muted">
                        {universities.find((u) => String(u.id) === String(announcementForm.universite_id))?.nom ?? 'Campus'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="app-badge app-badge--muted">Eau : {announcementForm.source_eau}</span>
                      <span className="app-badge app-badge--muted">
                        Électricité : {announcementForm.type_electricite.replace(/_/g, ' ')}
                      </span>
                      {announcementForm.statut_disponibilite && (
                        <span className="app-badge app-badge--success">{announcementForm.statut_disponibilite}</span>
                      )}
                    </>
                  )}
                </div>

                {mediaPreviews.length > 0 && (
                  <div className="d-flex gap-2 flex-wrap mt-3">
                    {mediaPreviews.map((preview) => (
                      <img
                        key={preview.url}
                        src={preview.url}
                        alt="Photo retenue"
                        style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border)' }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {isDemarcheur && (
              <div className="publish-form__section">
                <h3 className="publish-form__section-title">Crédits de publication</h3>
                <p className="publish-form__section-copy mb-3">
                  Chaque publication consomme un crédit. Ajoutez un pack si votre solde est insuffisant.
                </p>

                {!creditsLoaded ? (
                  <div className="app-state">
                    <div className="app-spinner" />
                    <p>Chargement de votre solde…</p>
                  </div>
                ) : portefeuille ? (
                  <WidgetPortefeuille
                    portefeuille={portefeuille}
                    transactions={transactions}
                    onBuyMore={() => {
                      document.getElementById('forfaits-inline')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }}
                  />
                ) : (
                  <div className="app-panel app-panel--muted">
                    <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                      Solde de crédits indisponible. La publication reste possible : le contrôle du quota est
                      effectué par le serveur.
                    </p>
                  </div>
                )}

                {portefeuille && portefeuille.credits_restants === 0 && (
                  <div className="app-panel mt-3" style={{ borderColor: '#f5c2c7', background: '#fff1f2' }}>
                    <p className="mb-0 fw-bold" style={{ color: '#e11d48', fontSize: '0.88rem' }}>
                      <AlertCircle size={15} className="d-inline mb-1" /> Quota de publication épuisé. Activez un pack
                      ci-dessous pour publier votre annonce.
                    </p>
                  </div>
                )}

                <div id="forfaits-inline" className="mt-3">
                  {uniqueForfaits.length > 0 ? (
                    <div className="row">
                      {uniqueForfaits.map((forfait) => (
                        <div key={forfait.id} className="col-md-4 col-sm-6 mb-3">
                          <div
                            className="app-panel h-100 d-flex flex-column"
                            style={forfait.est_populaire ? { borderColor: 'var(--primary)', borderWidth: 2 } : undefined}
                          >
                            {forfait.est_populaire && (
                              <span className="app-badge app-badge--success mb-2 d-inline-block align-self-start">
                                Recommandé
                              </span>
                            )}
                            <strong className="d-block mb-1">{forfait.titre}</strong>
                            <span className="fw-bold mb-1" style={{ fontSize: '1.2rem' }}>
                              {formatPrice(forfait.prix)}
                            </span>
                            <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                              {forfait.nombre_publications} publication(s) incluse(s)
                            </span>
                            <button
                              type="button"
                              className="button button--secondary button--fit mt-3 align-self-start"
                              disabled={!isKkiapayReady()}
                              onClick={() => handleAchatForfait(forfait)}
                            >
                              Acheter ce pack
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mb-0" style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                      Aucun pack disponible pour le moment.
                    </p>
                  )}
                </div>
              </div>
            )}

            {isDemarcheur && (
              <details className="mt-3">
                <summary style={{ cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem' }}>
                  Besoin d'un pack personnalisé ? Voir tous les forfaits
                </summary>
                <div className="mt-3">
                  <PageForfaits session={session} onToast={onToast} isEmbedded />
                </div>
              </details>
            )}
          </>
        )}

        {currentStep?.id === 'recap' && isBoutique && (
          <>
            <div className="publish-form__header">
              <h2 className="publish-form__section-title">Récapitulatif de votre article</h2>
              <p className="publish-form__intro">Vérifiez la présentation de votre offre avant de la publier sur l'e-shop.</p>
            </div>

            <div className="publish-form__section">
              <div className="app-panel app-panel--muted p-4">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                  <span className="badge bg-primary text-white text-xs px-2.5 py-1 rounded-pill">
                    {publiciteForm.categorie || 'Informatique'}
                  </span>
                  {publiciteForm.prix && (
                    <span className="fw-bold text-success fs-5">
                      {Number(publiciteForm.prix).toLocaleString('fr-FR')} FCFA
                    </span>
                  )}
                </div>
                <strong className="d-block fs-5 mb-2 text-dark">{publiciteForm.titre_promo || '—'}</strong>
                {publiciteForm.description && (
                  <p className="text-secondary small mb-3" style={{ whiteSpace: 'pre-line' }}>
                    {publiciteForm.description}
                  </p>
                )}
                <div className="d-flex flex-wrap gap-3 text-muted small pt-2 border-top">
                  {publiciteForm.quartier_cible && (
                    <span>📍 Zone : <strong>{publiciteForm.quartier_cible}</strong></span>
                  )}
                  {publiciteForm.lien_action && (
                    <span>🔗 Lien : <a href={publiciteForm.lien_action} target="_blank" rel="noreferrer">{publiciteForm.lien_action}</a></span>
                  )}
                </div>
                {publicitePreviews.length > 0 && (
                  <div className="mt-4">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="small text-muted font-bold">
                        Photos de l'article ({publicitePreviews.length})
                      </span>
                      <span
                        className="badge bg-success-subtle text-success small"
                        style={{ fontSize: '0.75rem', fontWeight: 700 }}
                      >
                        ⭐ Miniature : Photo #{publiciteForm.thumbnailIndex + 1}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))',
                        gap: 8,
                      }}
                    >
                      {publicitePreviews.map((p, idx) => (
                        <div
                          key={`${p.file.name}-${idx}`}
                          className="position-relative"
                          style={{
                            borderRadius: 10,
                            overflow: 'hidden',
                            border: idx === publiciteForm.thumbnailIndex ? '2px solid #16A34A' : '1px solid var(--border)',
                          }}
                        >
                          <img
                            src={p.url}
                            alt=""
                            style={{ width: '100%', height: 75, objectFit: 'cover', display: 'block' }}
                          />
                          {idx === publiciteForm.thumbnailIndex && (
                            <span
                              style={{
                                position: 'absolute',
                                bottom: 3,
                                left: 3,
                                background: '#16A34A',
                                color: '#fff',
                                fontSize: '8px',
                                fontWeight: 800,
                                padding: '1px 5px',
                                borderRadius: 4,
                              }}
                            >
                              Miniature
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {/* ── Navigation entre les étapes ── */}
        <div className="publish-form__actions">
          <div>
            {stepIndex > 0 && (
              <button type="button" className="button button--neutral" onClick={goToPreviousStep} disabled={isSubmitting}>
                <ArrowLeft size={16} />
                Précédent
              </button>
            )}
          </div>

          <div className="publish-form__actions-main">
            <span style={{ color: 'var(--muted)', fontSize: '0.8rem', alignSelf: 'center' }}>
              Étape {stepIndex + 1} sur {steps.length}
            </span>
            {currentStep?.id === 'recap' ? (
              <button type="submit" className="button button--primary" disabled={isSubmitting}>
                {isSubmitting ? (
                  <span className="app-spinner" style={{ width: 16, height: 16, margin: 0, borderWidth: 2 }} />
                ) : isBoutique ? (
                  <Megaphone size={16} />
                ) : (
                  <CheckCircle2 size={16} />
                )}
                {isSubmitting
                  ? 'Publication…'
                  : isBoutique
                    ? "Publier l'article"
                    : portefeuille && portefeuille.credits_restants === 0
                      ? 'Quota épuisé'
                      : "Publier l'annonce"}
              </button>
            ) : (
              <button type="submit" className="button button--primary">
                Continuer
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="d-flex align-items-center gap-2 mt-3" style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
        <Eye size={14} />
        <span>
          Les annonces publiées sont immédiatement visibles dans le catalogue après validation du quota de
          publication.
        </span>
      </div>
    </div>
  )
}
