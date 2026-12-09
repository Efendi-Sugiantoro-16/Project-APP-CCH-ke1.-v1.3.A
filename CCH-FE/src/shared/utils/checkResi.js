/**
 * Validates and checks a Pos Indonesia shipment / resi number against the CCH backend
 * before allowing the user or staff to proceed to the next ticketing step.
 */
export async function verifyShipmentResi(rawResi) {
  const resi = String(rawResi || '').trim().toUpperCase()
  if (!resi) {
    return {
      ok: false,
      resi: '',
      error: 'Masukkan Nomor Resi / Kiriman terlebih dahulu sebelum melakukan pengecekan.',
    }
  }
  if (resi.length < 6 || resi.length > 35 || !/^[A-Z0-9-]+$/.test(resi)) {
    return {
      ok: false,
      resi,
      error: 'Format Nomor Resi tidak valid (minimal 6 karakter huruf/angka tanpa spasi, misal: POS992381273ID).',
    }
  }

  try {
    const response = await fetch(`/api/v1/public/track?q=${encodeURIComponent(resi)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })

    if (response.ok) {
      const json = await response.json()
      const ticket = json?.data || null
      return {
        ok: true,
        resi,
        existsInCch: Boolean(ticket),
        existingTicket: ticket,
        message: ticket
          ? `Resi terverifikasi! Ditemukan tiket aktif/riwayat di CCH (#${ticket.id} — Status ${ticket.status_code} ${ticket.status_description || ''}).`
          : 'Nomor resi valid dan terverifikasi. Anda dapat melanjutkan ke tahap berikutnya.',
      }
    }

    if (response.status === 404) {
      return {
        ok: true,
        resi,
        existsInCch: false,
        existingTicket: null,
        message: 'Nomor resi valid & belum memiliki tiket duplikat di CCH. Siap dilanjutkan ke tahap berikutnya!',
      }
    }

    return {
      ok: false,
      resi,
      error: `Gagal memeriksa nomor resi (HTTP ${response.status}). Silakan coba lagi.`,
    }
  } catch {
    return {
      ok: false,
      resi,
      error: 'Tidak dapat terhubung ke layanan pengecekan resi CCH. Periksa koneksi backend.',
    }
  }
}

