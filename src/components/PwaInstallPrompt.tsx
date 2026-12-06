import React from 'react'
import { usePwaInstall } from '../hooks/usePwaInstall'

export const PwaInstallPrompt: React.FC = () => {
  const {
    isInstallable,
    isInstalled,
    isIos,
    promptInstall,
    dismissPrompt,
    showIosGuide,
    setShowIosGuide,
  } = usePwaInstall()

  React.useEffect(() => {
    // Plus besoin de pousser le body vers le haut avec la pilule flottante compacte
    return undefined
  }, [isInstalled, isInstallable, showIosGuide])

  if (isInstalled) return null

  return (
    <>
      {/* Pilule flottante moderne d'installation PWA */}
      {isInstallable && !showIosGuide && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[9990] flex justify-center px-3 sm:inset-x-auto sm:right-5 sm:justify-end sm:px-0">
          <div
            role="region"
            aria-label="Installation de l'application"
            className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-white/95 py-1.5 pl-2 pr-2 shadow-[0_10px_30px_rgba(15,23,42,0.14)] backdrop-blur-md"
            style={{
              maxWidth: '100%',
              animation: 'pwaSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          >
            <img
              src="/icons/icon-192x192.png"
              alt="ColoCampus"
              className="h-8 w-8 shrink-0 rounded-full object-cover ring-1 ring-slate-200/80"
            />

            <div className="min-w-0 pr-1 leading-tight">
              <div className="truncate text-[12.5px] font-bold text-slate-900">
                App ColoCampus
              </div>
              <div className="truncate text-[10.5px] font-medium text-slate-500">
                Accès rapide hors navigateur
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                void promptInstall()
              }}
              style={{ border: 'none' }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-0 bg-[#a4c639] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-[#8fad26] active:scale-95"
            >
              <i className="fa fa-download text-[10px]" />
              <span>Installer</span>
            </button>

            <button
              type="button"
              onClick={dismissPrompt}
              aria-label="Fermer"
              title="Plus tard"
              style={{ border: 'none', background: 'transparent' }}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-0 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <i className="fa fa-times text-xs" />
            </button>
          </div>
        </div>
      )}

      {/* Guide didactique pour iOS Safari */}
      {showIosGuide && isIos && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(4px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: '16px',
            animation: 'pwaFadeIn 0.25s ease forwards',
          }}
          onClick={() => setShowIosGuide(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#1e293b',
              color: '#ffffff',
              borderRadius: '20px',
              padding: '24px 20px',
              maxWidth: '420px',
              width: '100%',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
              position: 'relative',
              animation: 'pwaSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src="/icons/icon-192x192.png"
                  alt="ColoCampus"
                  style={{ width: '40px', height: '40px', borderRadius: '10px' }}
                />
                <div>
                  <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>
                    Installer sur iPhone / iPad
                  </h4>
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>3 étapes rapides</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: 'none',
                  color: '#94a3b8',
                  borderRadius: '50%',
                  width: '30px',
                  height: '30px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <i className="fa fa-times"></i>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '16px 0' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  padding: '12px 14px',
                  borderRadius: '12px',
                }}
              >
                <span
                  style={{
                    backgroundColor: '#a4c639',
                    color: '#ffffff',
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  1
                </span>
                <span style={{ fontSize: '13.5px', color: '#e2e8f0', lineHeight: 1.4 }}>
                  Touchez le bouton <strong>Partager</strong> en bas de Safari (l’icône <i className="fa fa-share-square-o"></i> carré avec flèche).
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  padding: '12px 14px',
                  borderRadius: '12px',
                }}
              >
                <span
                  style={{
                    backgroundColor: '#a4c639',
                    color: '#ffffff',
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  2
                </span>
                <span style={{ fontSize: '13.5px', color: '#e2e8f0', lineHeight: 1.4 }}>
                  Faites défiler le menu et sélectionnez <strong>« Sur l'écran d'accueil »</strong> (<i className="fa fa-plus-square-o"></i>).
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  padding: '12px 14px',
                  borderRadius: '12px',
                }}
              >
                <span
                  style={{
                    backgroundColor: '#a4c639',
                    color: '#ffffff',
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  3
                </span>
                <span style={{ fontSize: '13.5px', color: '#e2e8f0', lineHeight: 1.4 }}>
                  Touchez <strong>« Ajouter »</strong> en haut à droite pour finaliser l’installation.
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              style={{
                width: '100%',
                backgroundColor: '#a4c639',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
                marginTop: '8px',
                transition: 'background-color 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#8fad26'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#a4c639'
              }}
            >
              Compris !
            </button>
          </div>
        </div>
      )}
    </>
  )
}

// Petit bouton pouvant être placé dans le footer
export const PwaInstallButton: React.FC<{
  className?: string
  style?: React.CSSProperties
  label?: string
}> = ({ className = '', style = {}, label = "Installer l'application" }) => {
  const { isInstalled, promptInstall } = usePwaInstall()

  if (isInstalled) return null

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        void promptInstall()
      }}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        backgroundColor: 'rgba(164, 198, 57, 0.15)',
        color: '#a4c639',
        border: '1px solid rgba(164, 198, 57, 0.4)',
        borderRadius: '9999px',
        padding: '7px 14px',
        fontSize: '13px',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#a4c639'
        e.currentTarget.style.color = '#ffffff'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'rgba(164, 198, 57, 0.15)'
        e.currentTarget.style.color = '#a4c639'
      }}
    >
      <i className="fa fa-mobile" style={{ fontSize: '16px' }}></i>
      <span>{label}</span>
    </button>
  )
}
