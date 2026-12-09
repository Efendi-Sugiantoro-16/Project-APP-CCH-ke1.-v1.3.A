/**
 * Social Media & Telegram AI Intake API Client
 * Berkomunikasi dengan microservice CCH-AI-ENGINE melalui Vite proxy /api/ai
 */

export const socialApi = {
  /**
   * Mengambil stream feed postingan / keluhan media sosial & Telegram terkini
   */
  async getFeed({ platform = 'ALL', urgency = 'ALL', hasTicket = null, limit = 50 } = {}) {
    const params = new URLSearchParams()
    if (platform && platform !== 'ALL') params.set('platform', platform)
    if (urgency && urgency !== 'ALL') params.set('urgency', urgency)
    if (hasTicket !== null) params.set('has_ticket', String(hasTicket))
    params.set('limit', String(limit))

    const res = await fetch(`/api/ai/api/v1/social/feed?${params.toString()}`, {
      headers: {
        'Accept': 'application/json',
      },
    })
    if (!res.ok) {
      throw new Error(`Gagal memuat feed medsos (${res.status} ${res.statusText})`)
    }
    return res.json()
  },

  /**
   * Ingest manual sebuah postingan medsos atau chat telegram
   */
  async ingestPost({
    platform,
    authorName,
    authorHandle,
    content,
    permalink = null,
    authorPhone = null,
    authorEmail = null,
    autoCreateTicket = true,
  }) {
    const res = await fetch('/api/ai/api/v1/social/ingest', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        platform,
        author_name: authorName,
        author_handle: authorHandle,
        content,
        permalink,
        author_phone: authorPhone,
        author_email: authorEmail,
        auto_create_ticket: autoCreateTicket,
      }),
    })
    if (!res.ok) {
      throw new Error(`Gagal memproses ingest medsos (${res.status})`)
    }
    return res.json()
  },

  /**
   * Mengambil status live Autonomous Agentic Scraping & Ingestion Worker
   */
  async getAgentStatus() {
    const res = await fetch('/api/ai/api/v1/social/agent/status', {
      headers: {
        'Accept': 'application/json',
      },
    })
    if (!res.ok) {
      throw new Error(`Gagal memuat status agentic worker (${res.status})`)
    }
    return res.json()
  },

  /**
   * Mengaktifkan / menonaktifkan Autonomous Agentic Scraping Worker
   */
  async toggleAgent(enable = null) {
    const params = new URLSearchParams()
    if (enable !== null) params.set('enable', String(enable))

    const res = await fetch(`/api/ai/api/v1/social/agent/toggle?${params.toString()}`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
      },
    })
    if (!res.ok) {
      throw new Error(`Gagal mengubah status agentic worker (${res.status})`)
    }
    return res.json()
  },

  /**
   * Memicu 1 siklus scraping dan triase kognitif seketika (on-demand)
   */
  async triggerPollNow() {
    const res = await fetch('/api/ai/api/v1/social/agent/poll-now', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
      },
    })
    if (!res.ok) {
      throw new Error(`Gagal memicu siklus agentic poll (${res.status})`)
    }
    return res.json()
  },

  /**
   * Mengambil riwayat pengiriman notifikasi follow-up otomatis ke pelanggan
   */
  async getFollowups({ limit = 50 } = {}) {
    const res = await fetch(`/api/ai/api/v1/social/followups?limit=${limit}`, {
      headers: {
        'Accept': 'application/json',
      },
    })
    if (!res.ok) {
      throw new Error(`Gagal memuat log follow-up medsos (${res.status})`)
    }
    return res.json()
  },

  /**
   * Memicu pengecekan dan pengiriman follow-up mutasi status tiket seketika
   */
  async triggerFollowupCheck() {
    const res = await fetch('/api/ai/api/v1/social/followups/trigger', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
      },
    })
    if (!res.ok) {
      throw new Error(`Gagal memicu pengecekan follow-up (${res.status})`)
    }
    return res.json()
  },

  /**
   * Status layanan 1-Way Scraping X/Twitter berbasis Apify
   */
  async getApifyStatus() {
    const res = await fetch('/api/ai/api/v1/social/apify/status', {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      throw new Error(`Gagal memuat status Apify (${res.status})`)
    }
    return res.json()
  },

  /**
   * Menarik keluhan X/Twitter secara 1-Arah (tanpa komunikasi 2 arah) via Apify
   * dan langsung menerbitkan tiket resmi CCH (CRUD MariaDB, Sumber #5 Twitter)
   */
  async scrapeTwitterApify({
    searchQuery = null,
    maxItems = 5,
    autoCreateTicket = true,
    useSandboxIfUnconfigured = true,
  } = {}) {
    const res = await fetch('/api/ai/api/v1/social/apify/scrape-twitter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        search_query: searchQuery,
        max_items: maxItems,
        auto_create_ticket: autoCreateTicket,
        use_sandbox_if_unconfigured: useSandboxIfUnconfigured,
      }),
    })
    if (!res.ok) {
      throw new Error(`Gagal menjalankan scraping X/Twitter Apify (${res.status})`)
    }
    return res.json()
  },

  /**
   * Status koneksi WhatsApp 2-Way Bot Bridge (Baileys :8085)
   */
  async getWhatsAppStatus() {
    const res = await fetch('/api/ai/api/v1/social/whatsapp/status', {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      throw new Error(`Gagal memuat status WhatsApp Bridge (${res.status})`)
    }
    return res.json()
  },

  /**
   * Simulasi / Uji Pesan Masuk 2-Arah WhatsApp (langsung menerbitkan tiket CCH Sumber #14 & balasan 2-arah!)
   */
  async simulateWhatsAppIncoming({ phone, senderName, message, autoCreateTicket = true }) {
    const res = await fetch('/api/ai/api/v1/social/whatsapp/incoming', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        phone,
        sender_name: senderName,
        message,
        auto_create_ticket: autoCreateTicket,
      }),
    })
    if (!res.ok) {
      throw new Error(`Gagal menguji pesan 2-arah WhatsApp (${res.status})`)
    }
    return res.json()
  },
}

