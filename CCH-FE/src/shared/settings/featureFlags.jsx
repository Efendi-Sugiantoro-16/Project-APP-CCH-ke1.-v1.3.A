import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'cch_v2_feature_flags'

export const ENVIRONMENT_PRESETS = {
  development: {
    environmentMode: 'development',
    showWaTestButton: true,
    showApifyScrapeButton: true,
    showQuickDemoPresets: true,
    showWhatsNewBadge: true,
    enableWorkspaceAiModal: false,
    requireResiCheck: true,
    enforceFollowUpSequence: true,
    showPublicPdpNotice: true,
  },
  staging: {
    environmentMode: 'staging',
    showWaTestButton: false,
    showApifyScrapeButton: true,
    showQuickDemoPresets: false,
    showWhatsNewBadge: true,
    enableWorkspaceAiModal: false,
    requireResiCheck: true,
    enforceFollowUpSequence: true,
    showPublicPdpNotice: true,
  },
  production: {
    environmentMode: 'production',
    showWaTestButton: false,
    showApifyScrapeButton: false,
    showQuickDemoPresets: false,
    showWhatsNewBadge: false,
    enableWorkspaceAiModal: false,
    requireResiCheck: true,
    enforceFollowUpSequence: true,
    showPublicPdpNotice: true,
  },
}

export const DEFAULT_FEATURE_FLAGS = ENVIRONMENT_PRESETS.development

function readStoredFlags() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_FEATURE_FLAGS
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return DEFAULT_FEATURE_FLAGS
    return {
      ...DEFAULT_FEATURE_FLAGS,
      ...parsed,
    }
  } catch {
    return DEFAULT_FEATURE_FLAGS
  }
}

const FeatureFlagsContext = createContext({
  flags: DEFAULT_FEATURE_FLAGS,
  setFlag: () => {},
  applyPreset: () => {},
  resetFlags: () => {},
})

export function FeatureFlagsProvider({ children }) {
  const [flags, setFlags] = useState(readStoredFlags)

  const persist = useCallback((next) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota errors
    }
  }, [])

  const setFlag = useCallback(
    (key, value) => {
      setFlags((prev) => {
        const next = { ...prev, [key]: value }
        persist(next)
        return next
      })
    },
    [persist],
  )

  const applyPreset = useCallback(
    (envKey) => {
      const preset = ENVIRONMENT_PRESETS[envKey]
      if (!preset) return
      persist(preset)
      setFlags(preset)
    },
    [persist],
  )

  const resetFlags = useCallback(() => {
    persist(DEFAULT_FEATURE_FLAGS)
    setFlags(DEFAULT_FEATURE_FLAGS)
  }, [persist])

  // Sync changes across open browser tabs automatically
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) {
        setFlags(readStoredFlags())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(
    () => ({ flags, setFlag, applyPreset, resetFlags }),
    [flags, setFlag, applyPreset, resetFlags],
  )

  return <FeatureFlagsContext.Provider value={value}>{children}</FeatureFlagsContext.Provider>
}

export function useFeatureFlags() {
  return useContext(FeatureFlagsContext)
}

