import { useEffect, useRef } from 'react'
import { ArrowRight, MessageSquare, SlidersHorizontal, UserCheck } from 'lucide-react'
import type { ExplorerFilters } from '../components/FilterDrawer'
import { HomeHero } from '../components/HomeHero'
import { CategorizedAnnoncesSection } from '../components/CategorizedAnnoncesSection'
import { CitiesSection } from '../components/CitiesSection'
import { PartnerAds } from '../components/PartnerAds'
import { FaqSection } from '../components/FaqSection'
import { AvisSection } from '../components/AvisSection'
import { AppDownloadSection } from '../components/AppDownloadSection'
import { usePublicitesBoutiques } from '../hooks/usePublicitesBoutiques'
import {
  destroyHeroSlider,
  initHeroSlider,
} from '../carousel'

interface HomePageProps {
  filters: ExplorerFilters
  onChangeFilters: (filters: ExplorerFilters) => void
  onOpenFilters: () => void
}

const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    icon: UserCheck,
    title: 'Créez votre profil',
    text: "Inscrivez-vous avec votre établissement et validez votre pièce d'identité.",
    cta: { href: '#/inscription', label: "S'inscrire" },
  },
  {
    num: '02',
    icon: SlidersHorizontal,
    title: 'Filtrez les offres',
    text: 'Triez chambres vérifiées, colocations et binômes par quartier et budget.',
    cta: { href: '#/logements', label: 'Explorer' },
  },
  {
    num: '03',
    icon: MessageSquare,
    title: 'Contactez en direct',
    text: "Échangez sans intermédiaire et visitez avant tout engagement.",
    cta: { href: '#/publier', label: 'Publier' },
  },
]

export function HomePage({ filters, onChangeFilters, onOpenFilters }: HomePageProps) {
  const heroSliderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    initHeroSlider(heroSliderRef.current)
    return () => destroyHeroSlider(heroSliderRef.current)
  }, [])

  const { publicites } = usePublicitesBoutiques(filters.quartier || undefined)

  return (
    <>
      {/* ═══════════ 1. HERO — Modèle Modern-Slider ═══════════ */}
      <div className="main-banner header-text" id="top">
        <div className="Modern-Slider" ref={heroSliderRef}>
          {/* Item */}
          <div className="item item-1">
            <div className="img-fill">
              <div className="text-content">
                <h6>ColoCampus - la colocation étudiante au Bénin</h6>
                <h4>
                  Trouvez votre chambre près de <br /> votre campus universitaire
                </h4>
                <p>
                  Chambres vérifiées, places en colocation et binômes : ColoCampus regroupe toutes les offres de
                  logement étudiant dans les 5 grandes villes universitaires du Bénin : Abomey-Calavi (UAC), Cotonou (facultés et écoles),
                  Parakou (UP), Abomey (UNSTIM) et Porto-Novo (UNA).
                </p>
                <a href="#/logements" className="filled-button">
                  Voir les logements
                </a>
              </div>
            </div>
          </div>
          {/* // Item */}
          {/* Item */}
          <div className="item item-2">
            <div className="img-fill">
              <div className="text-content">
                <h6>Étudiant déjà installé ? Devenez hôte !</h6>
                <h4>
                  Une chambre libre ? <br /> Louez-la à un colocataire vérifié
                </h4>
                <p>
                  Vous avez déjà une chambre dans une ville étudiante et cherchez un colocataire pour partager
                  l'espace et les frais ? Publiez votre place libre et contactez des étudiants compatibles avec votre
                  profil académique et vos habitudes de vie.
                </p>
                <a href="#/publier" className="filled-button">
                  Déposer une annonce
                </a>
              </div>
            </div>
          </div>
          {/* // Item */}
          {/* Item */}
          <div className="item item-3">
            <div className="img-fill">
              <div className="text-content">
                <h6>Deux étudiants, un même objectif : se loger</h6>
                <h4>
                  Trouvez le binôme idéal <br /> pour louer ensemble
                </h4>
                <p>
                  Aucune chambre sous le coude ? Associez-vous avec un autre étudiant de votre campus pour prospecter
                  à deux, négocier à deux et partager un 2 pièces salon ou un studio. La colocation, c'est plus
                  simple à plusieurs.
                </p>
                <a href="#/logements" className="filled-button">
                  Rechercher un binôme
                </a>
              </div>
            </div>
          </div>
          {/* // Item */}
        </div>
      </div>

      {/* ═══════════ 2. BANDEAU DE RECHERCHE ═══════════ */}
      <HomeHero filters={filters} onChangeFilters={onChangeFilters} onOpenFilters={onOpenFilters} />

      {/* ═══════════ 3. BANDEAU INTRO / VALEUR AJOUTÉE (TEXTE EN NOIR) ═══════════ */}
      <div className="request-form">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-9 col-md-8">
              <h4 className="request-form-title">
                Logement étudiant simple et fiable au Bénin
              </h4>
              <p className="request-form-desc mb-0">
                Chambres et colocations vérifiées à <strong>Abomey-Calavi</strong>, <strong>Cotonou</strong>, <strong>Parakou</strong>, <strong>Abomey</strong> et <strong>Porto-Novo</strong> — contact direct avec des propriétaires certifiés, sans frais de visite abusifs.
              </p>
            </div>
            <div className="col-lg-3 col-md-4 text-md-right mt-3 mt-md-0">
              <a href="#/a-propos" className="request-form-cta border-button">
                <span>En savoir plus</span>
                <i className="fa fa-arrow-right"></i>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════ REGROUPEMENT PAR VILLE ═══════════ */}
      <CitiesSection />

      {/* ═══════════ 4. CATÉGORIES + ANNONCES EN VEDETTE ═══════════ */}
      <div className="container py-4 sm:py-6">
        <CategorizedAnnoncesSection />
      </div>

      <AvisSection />

      {/* ═══════════ 6. COMMENT ÇA MARCHE ═══════════ */}
      <section className="bg-slate-50/80 border-y border-slate-200/70 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-5 sm:mb-6">
            <div>
              <h2
                style={{ margin: 0, lineHeight: 1.2 }}
                className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900"
              >
                Comment ça <span className="text-[#6f8d21]">marche</span>
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 m-0">
                Trois étapes simples pour trouver votre logement étudiant.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HOW_IT_WORKS_STEPS.map((step) => {
              const Icon = step.icon
              return (
                <a
                  key={step.num}
                  href={step.cta.href}
                  className="group flex flex-col justify-between rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-2xs no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a4c639] hover:shadow-[0_10px_24px_rgba(15,23,42,0.06)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f8e6] text-[#5c7316] transition-colors group-hover:bg-[#a4c639] group-hover:text-white">
                        <Icon size={17} />
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Étape {step.num}
                      </span>
                    </div>

                    <h3
                      style={{ fontSize: '15px', lineHeight: 1.3, margin: '12px 0 0 0' }}
                      className="font-bold text-slate-900 group-hover:text-[#5c7316] transition-colors"
                    >
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500 m-0">
                      {step.text}
                    </p>
                  </div>

                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#5c7316] group-hover:text-slate-900 transition-colors">
                    <span>{step.cta.label}</span>
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </section>

      {/* ═══════════ 7. TÉLÉCHARGEMENT APPLICATION MOBILE ═══════════ */}
      <AppDownloadSection />

      {/* ═══════════ 8. PARTENAIRES (publicités boutiques réelles) ═══════════ */}
      <div className="mt-6 md:mt-10 relative z-10">
        <div className="container">
          <PartnerAds publicites={publicites} />
        </div>
      </div>

      {/* ═══════════ 9. FAQ ═══════════ */}
      <FaqSection />
    </>
  )
}
