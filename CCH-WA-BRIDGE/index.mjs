/**
 * 💬 CCH-WA-BRIDGE — WhatsApp 2-Way Bot Bridge via Baileys
 * PT Pos Indonesia (Persero) — Customer Complaint Handling v2.0 Enterprise
 *
 * Pasangan 2-Arah sejajar dengan Telegram Bot (@cch_posind_ai_bot):
 *  1. Inbound WA (Customer -> Baileys -> CCH-AI-ENGINE /api/v1/social/whatsapp/incoming -> Reply WA)
 *  2. Outbound WA (CCH-BE Status Update -> HMAC Webhook -> CCH-AI-ENGINE -> POST :8085/api/send -> Customer WA)
 */

import http from 'node:http'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys'
import pino from 'pino'
import qrcode from 'qrcode-terminal'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIdx = line.indexOf('=')
    if (eqIdx <= 0) continue
    const key = line.slice(0, eqIdx).trim()
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
    if (!process.env[key]) {
      process.env[key] = val
    }
  }
}

// Load local .env first, then inherit shared secret from CCH-AI-ENGINE/.env if not overridden
loadEnvFile(path.join(__dirname, '.env'))
loadEnvFile(path.resolve(__dirname, '../CCH-AI-ENGINE/.env'))

const PORT = Number(process.env.WA_BRIDGE_PORT || 8085)
const HOST = process.env.WA_BRIDGE_HOST || '127.0.0.1'
const AI_ENGINE_URL = (process.env.CCH_AI_ENGINE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')
const BRIDGE_SECRET = process.env.WA_BRIDGE_SECRET || process.env.WEBHOOK_SECRET || 'cch-wa-bridge-secret-2026'
const AUTH_DIR = path.resolve(__dirname, process.env.AUTH_DIR || './auth_info_baileys')

const logger = pino({ level: process.env.LOG_LEVEL || 'warn' })

let sock = null
let connectionState = 'initializing'
let latestQr = null
let connectedPhone = null
let isReconnecting = false

function timingSafeMatch(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || !expected) return false
  const a = Buffer.from(provided, 'utf8')
  const b = Buffer.from(expected, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

function normalizePhone(raw) {
  const digits = String(raw || '').split('@')[0].split(':')[0].replace(/\D+/g, '')
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  return digits
}

function extractMessageText(msg) {
  const m = msg?.message
  if (!m) return ''
  if (m.conversation) return m.conversation
  if (m.extendedTextMessage?.text) return m.extendedTextMessage.text
  if (m.imageMessage?.caption) return m.imageMessage.caption
  if (m.documentMessage?.caption) return m.documentMessage.caption
  return ''
}

async function startBaileys() {
  if (isReconnecting) return
  isReconnecting = true

  try {
    fs.mkdirSync(AUTH_DIR, { recursive: true })
    const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR)
    const { version } = await fetchLatestBaileysVersion()

    sock = makeWASocket({
      version,
      auth: state,
      logger,
      printQRInTerminal: false,
      browser: ['CCH Pos Indonesia AI', 'Chrome', '2.0.0'],
      syncFullHistory: false,
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update
      if (qr) {
        latestQr = qr
        connectionState = 'awaiting_qr_scan'
        console.log('\n📱 [CCH-WA-BRIDGE] Scan QR Code WhatsApp berikut untuk mengaktifkan Bot 2-Arah Pos Indonesia:')
        qrcode.generate(qr, { small: true })
      }
      if (connection === 'open') {
        latestQr = null
        connectionState = 'connected'
        connectedPhone = normalizePhone(sock?.user?.id || '')
        console.log(`✅ [CCH-WA-BRIDGE] WhatsApp Baileys TERHUBUNG! Nomor Bot: +${connectedPhone}`)
      } else if (connection === 'close') {
        const statusCode = lastDisconnect?.error?.output?.statusCode
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut
        connectionState = shouldReconnect ? 'reconnecting' : 'logged_out'
        connectedPhone = null
        console.warn(`⚠️ [CCH-WA-BRIDGE] Koneksi terputus (code=${statusCode}). Reconnect=${shouldReconnect}`)
        if (shouldReconnect) {
          setTimeout(() => {
            isReconnecting = false
            startBaileys()
          }, 4000)
        }
      }
    })

    // Handle Incoming 2-Way Private Messages
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return
      for (const msg of messages) {
        try {
          if (!msg?.message || msg.key?.fromMe) continue
          const remoteJid = msg.key?.remoteJid || ''
          // Hanya layani chat pribadi 1-on-1 (abaikan grup & status broadcast)
          if (!remoteJid.endsWith('@s.whatsapp.net')) continue

          const text = extractMessageText(msg).trim()
          if (!text) continue

          const phone = normalizePhone(remoteJid)
          const senderName = (msg.pushName || `Pelanggan WA ${phone.slice(-4)}`).trim()
          const messageId = msg.key?.id || ''

          console.log(`📩 [WA INBOUND] +${phone} (${senderName}): ${text.slice(0, 80)}`)

          const aiResp = await fetch(`${AI_ENGINE_URL}/api/v1/social/whatsapp/incoming`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-WA-Bridge-Secret': BRIDGE_SECRET,
            },
            body: JSON.stringify({
              phone,
              sender_name: senderName,
              message: text,
              message_id: messageId,
              auto_create_ticket: true,
            }),
          })

          if (!aiResp.ok) {
            console.error(`❌ [WA -> AI-ENGINE] HTTP ${aiResp.status}`)
            continue
          }

          const data = await aiResp.json()
          if (data?.reply && data.status !== 'ignored') {
            await sock.sendMessage(remoteJid, { text: data.reply })
            console.log(`📤 [WA 2-WAY REPLY] -> +${phone} | action=${data.action_taken} | ticket=${data.ticket_id || '-'}`)
          }
        } catch (err) {
          console.error('❌ [WA INBOUND ERROR]', err?.message || err)
        }
      }
    })
  } catch (err) {
    connectionState = 'error'
    console.error('❌ [CCH-WA-BRIDGE] Gagal memulai Baileys:', err?.message || err)
  } finally {
    isReconnecting = false
  }
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > maxBytes) {
        reject(new Error('Payload too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        reject(new Error('Invalid JSON payload'))
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload)
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(body)
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`)

  if (req.method === 'GET' && url.pathname === '/health') {
    return sendJson(res, 200, {
      service: 'cch-wa-bridge',
      status: 'ok',
      connected: connectionState === 'connected',
      connection_state: connectionState,
      qr_available: Boolean(latestQr),
      phone_number: connectedPhone,
      ai_engine_url: AI_ENGINE_URL,
    })
  }

  if (req.method === 'GET' && url.pathname === '/api/qr') {
    return sendJson(res, 200, {
      connected: connectionState === 'connected',
      connection_state: connectionState,
      qr: latestQr,
    })
  }

  if (req.method === 'POST' && url.pathname === '/api/send') {
    const providedSecret = String(req.headers['x-wa-bridge-secret'] || '')
    if (!timingSafeMatch(providedSecret, BRIDGE_SECRET)) {
      return sendJson(res, 401, { status: 'error', message: 'Unauthorized X-WA-Bridge-Secret' })
    }

    try {
      const body = await readJsonBody(req)
      const phone = normalizePhone(body.phone)
      const message = String(body.message || '').trim()
      if (!phone || !message) {
        return sendJson(res, 400, { status: 'error', message: 'phone and message are required' })
      }
      if (!sock || connectionState !== 'connected') {
        return sendJson(res, 503, {
          status: 'error',
          message: `WhatsApp Baileys belum terhubung (state: ${connectionState}). Scan QR terlebih dahulu.`,
        })
      }

      const jid = `${phone}@s.whatsapp.net`
      await sock.sendMessage(jid, { text: message })
      console.log(`⚡ [WA OUTBOUND PUSH] -> +${phone} (${message.length} chars)`)
      return sendJson(res, 200, { status: 'success', phone, jid })
    } catch (err) {
      return sendJson(res, 500, { status: 'error', message: err?.message || 'Failed to send WhatsApp message' })
    }
  }

  return sendJson(res, 404, { status: 'error', message: 'Not Found' })
})

server.listen(PORT, HOST, () => {
  console.log(`🚀 [CCH-WA-BRIDGE] HTTP API aktif di http://${HOST}:${PORT}`)
  console.log(`🔗 [CCH-WA-BRIDGE] Terhubung ke CCH-AI-ENGINE: ${AI_ENGINE_URL}`)
  startBaileys()
})
