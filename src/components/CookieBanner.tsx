import { useEffect, useState } from 'react'
import { getStoredCookieConsent, storeCookieConsent, type CookieConsentChoice } from '../services/consent'
import { UiIcon } from './UiIcons'

const LEGAL_LINKS = [
  { href: '#/politique-privee', label: 'Confidentialité' },
  { href: '#/cgu', label: 'CGU' },
] as const

export function CookieBanner() {
  const [choice, setChoice] = useState<CookieConsentChoice | null>(() => getStoredCookieConsent())

  useEffect(() => {
    setChoice(getStoredCookieConsent())
  }, [])

  function handleChoice(nextChoice: CookieConsentChoice) {
    storeCookieConsent(nextChoice)
    setChoice(nextChoice)
  }

  if (choice) {
    return null
  }

  return (
    <div className={'fixed bottom-20 left-3 right-3 z-[80] sm:bottom-5 sm:left-5 sm:right-auto sm:w-[350px]'}>
      <section
        className={'rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-[0_14px_38px_rgba(15,23,42,0.14)] backdrop-blur-md'}
        role={'region'}
        aria-label={'Gestion des cookies'}
      >
        <div className={'flex items-center gap-2.5'}>
          <span className={'grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--primary-pale)] text-[var(--primary)]'}>
            <UiIcon name={'shield'} className={'h-4 w-4'} />
          </span>
          <h2
            className={'font-bold text-slate-900'}
            style={{ fontSize: '13px', lineHeight: 1.25, margin: 0 }}
          >
            Cookies & confidentialité
          </h2>
        </div>

        <p className={'mt-2 text-[11.5px] leading-relaxed text-slate-600'}>
          Nous utilisons des cookies essentiels pour sécuriser votre session et mémoriser vos préférences.{' '}
          {LEGAL_LINKS.map((link, idx) => (
            <span key={link.label}>
              {idx > 0 && ' · '}
              <a
                href={link.href}
                className={'font-semibold text-[var(--primary)] underline-offset-2 hover:underline'}
              >
                {link.label}
              </a>
            </span>
          ))}
        </p>

        <div className={'mt-3 grid grid-cols-2 gap-2'}>
          <button
            type={'button'}
            className={'inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50'}
            onClick={() => handleChoice('refused')}
          >
            Refuser
          </button>

          <button
            type={'button'}
            style={{ border: 'none' }}
            className={'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--primary)] px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:brightness-105'}
            onClick={() => handleChoice('accepted')}
          >
            <UiIcon name={'check'} className={'h-3.5 w-3.5'} />
            Accepter
          </button>
        </div>
      </section>
    </div>
  )
}
