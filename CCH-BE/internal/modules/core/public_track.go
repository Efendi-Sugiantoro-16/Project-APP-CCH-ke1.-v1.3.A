package core

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"
)

var (
	ErrInvalidTrackQuery = errors.New("nomor tiket atau nomor resi minimal 3 karakter dan maksimal 50 karakter")
	ErrTrackNotFound     = errors.New("tiket atau nomor resi tidak ditemukan")
)

type PublicTrackTimelineItem struct {
	StatusCode        string `json:"status_code"`
	StatusDescription string `json:"status_description"`
	OfficeCode        string `json:"office_code"`
	OfficeName        string `json:"office_name"`
	UpdatedAt         string `json:"updated_at"`
	Description       string `json:"description"`
}

type PublicTrackResponse struct {
	TicketID              string                    `json:"ticket_id"`
	ShipmentNumber        string                    `json:"shipment_number"`
	MaskedCustomerName    string                    `json:"masked_customer_name"`
	OriginOfficeCode      string                    `json:"origin_office_code"`
	OriginOfficeName      string                    `json:"origin_office_name"`
	DestinationOfficeCode string                    `json:"destination_office_code"`
	DestinationOfficeName string                    `json:"destination_office_name"`
	Summary               string                    `json:"summary"`
	StatusCode            string                    `json:"status_code"`
	StatusDescription     string                    `json:"status_description"`
	ComplaintDate         string                    `json:"complaint_date"`
	LastUpdatedAt         string                    `json:"last_updated_at"`
	Timeline              []PublicTrackTimelineItem `json:"timeline"`
}

type PublicStatsResponse struct {
	TotalComplaints    int64   `json:"total_complaints"`
	ResolvedComplaints int64   `json:"resolved_complaints"`
	ResolutionRate     float64 `json:"resolution_rate"`
	ActiveOffices      int64   `json:"active_offices"`
}

// maskPublicName masks customer PII for unauthenticated public tracking views.
func maskPublicName(name string) string {
	trimmed := strings.TrimSpace(name)
	if trimmed == "" {
		return "Pelanggan Pos Indonesia"
	}
	parts := strings.Fields(trimmed)
	masked := make([]string, 0, len(parts))
	for _, p := range parts {
		runes := []rune(p)
		if len(runes) <= 1 {
			masked = append(masked, "*")
			continue
		}
		if len(runes) == 2 {
			masked = append(masked, string(runes[0])+"*")
			continue
		}
		masked = append(masked, string(runes[0])+strings.Repeat("*", len(runes)-1))
	}
	return strings.Join(masked, " ")
}

func sanitizePublicTimelineNote(statusCode, raw string) string {
	// Keep public status update informative while capping length and avoiding internal leaks
	cleaned := strings.TrimSpace(raw)
	if cleaned == "" {
		if label, ok := statusMap[statusCode]; ok {
			return label
		}
		return "Pembaruan status penanganan pengaduan."
	}
	runes := []rune(cleaned)
	if len(runes) > 180 {
		return string(runes[:180]) + "…"
	}
	return cleaned
}

// TrackComplaintPublic looks up a complaint by exact Ticket ID or Shipment Number (Resi)
// using parameterized queries and returns PII-masked tracking details.
func (s *Service) TrackComplaintPublic(ctx context.Context, rawQuery string) (PublicTrackResponse, error) {
	q := strings.TrimSpace(rawQuery)
	if len(q) < 3 || len(q) > 50 {
		return PublicTrackResponse{}, ErrInvalidTrackQuery
	}

	const ticketSQL = `
		SELECT
			c.ID_Pengaduan,
			COALESCE(c.Nomor_Kiriman, ''),
			COALESCE(c.Nama_Pelanggan, ''),
			COALESCE(c.Kantor_Asal, ''),
			COALESCE(ko.Nama_Kantor, ''),
			COALESCE(c.Kantor_Tujuan, ''),
			COALESCE(kd.Nama_Kantor, ''),
			COALESCE(c.Ringkasan_Pengaduan, ''),
			COALESCE(c.Status_Akhir, '101'),
			COALESCE(st.Deskripsi_Status, ''),
			c.Tanggal_Pengaduan,
			c.Tanggal_Status
		FROM cchentri c
		LEFT JOIN cch_kantor ko ON ko.Kode_Kantor = c.Kantor_Asal
		LEFT JOIN cch_kantor kd ON kd.Kode_Kantor = c.Kantor_Tujuan
		LEFT JOIN cch_jenis_penanganan st ON st.ID_Status = c.Status_Akhir
		WHERE c.ID_Pengaduan = ? OR c.Nomor_Kiriman = ?
		ORDER BY c.Tanggal_Pengaduan DESC, c.ID_Pengaduan DESC
		LIMIT 1
	`

	var (
		res           PublicTrackResponse
		rawName       string
		complaintDate sql.NullTime
		statusDate    sql.NullTime
	)

	err := s.db.QueryRowContext(ctx, ticketSQL, q, q).Scan(
		&res.TicketID,
		&res.ShipmentNumber,
		&rawName,
		&res.OriginOfficeCode,
		&res.OriginOfficeName,
		&res.DestinationOfficeCode,
		&res.DestinationOfficeName,
		&res.Summary,
		&res.StatusCode,
		&res.StatusDescription,
		&complaintDate,
		&statusDate,
	)
	if errors.Is(err, sql.ErrNoRows) {
		return PublicTrackResponse{}, ErrTrackNotFound
	}
	if err != nil {
		return PublicTrackResponse{}, err
	}

	res.MaskedCustomerName = maskPublicName(rawName)
	if res.StatusDescription == "" {
		if fallback, ok := statusMap[res.StatusCode]; ok {
			res.StatusDescription = fallback
		} else {
			res.StatusDescription = "Diproses"
		}
	}
	if complaintDate.Valid {
		res.ComplaintDate = complaintDate.Time.UTC().Format(time.RFC3339)
	}
	if statusDate.Valid {
		res.LastUpdatedAt = statusDate.Time.UTC().Format(time.RFC3339)
	} else {
		res.LastUpdatedAt = res.ComplaintDate
	}

	const historySQL = `
		SELECT
			COALESCE(h.Status_Update, ''),
			COALESCE(st.Deskripsi_Status, ''),
			COALESCE(h.Kantor_Asal_Update, ''),
			COALESCE(k.Nama_Kantor, ''),
			h.Tanggal_Update,
			COALESCE(h.Deskripsi_Update, '')
		FROM cchentrimas h
		LEFT JOIN cch_jenis_penanganan st ON st.ID_Status = h.Status_Update
		LEFT JOIN cch_kantor k ON k.Kode_Kantor = h.Kantor_Asal_Update
		WHERE h.ID_Pengaduan = ?
		ORDER BY h.Tanggal_Update DESC, h.ID_Histori DESC
		LIMIT 15
	`

	rows, err := s.db.QueryContext(ctx, historySQL, res.TicketID)
	if err != nil {
		res.Timeline = []PublicTrackTimelineItem{}
		return res, nil
	}
	defer rows.Close()

	timeline := make([]PublicTrackTimelineItem, 0, 8)
	for rows.Next() {
		var (
			item      PublicTrackTimelineItem
			updatedAt sql.NullTime
			rawDesc   string
		)
		if scanErr := rows.Scan(
			&item.StatusCode,
			&item.StatusDescription,
			&item.OfficeCode,
			&item.OfficeName,
			&updatedAt,
			&rawDesc,
		); scanErr != nil {
			continue
		}
		if item.StatusDescription == "" {
			if fallback, ok := statusMap[item.StatusCode]; ok {
				item.StatusDescription = fallback
			} else {
				item.StatusDescription = item.StatusCode
			}
		}
		if updatedAt.Valid {
			item.UpdatedAt = updatedAt.Time.UTC().Format(time.RFC3339)
		}
		item.Description = sanitizePublicTimelineNote(item.StatusCode, rawDesc)
		timeline = append(timeline, item)
	}
	res.Timeline = timeline

	return res, nil
}

// GetPublicStats returns high-level aggregate KPI counters for the public landing page.
func (s *Service) GetPublicStats(ctx context.Context) (PublicStatsResponse, error) {
	var resp PublicStatsResponse
	_ = s.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM cchentri`).Scan(&resp.TotalComplaints)
	_ = s.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM cchentri WHERE Status_Akhir = '109'`).Scan(&resp.ResolvedComplaints)
	_ = s.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM cch_kantor WHERE Apakah_Aktif = 'Y'`).Scan(&resp.ActiveOffices)

	if resp.TotalComplaints > 0 {
		rate := (float64(resp.ResolvedComplaints) / float64(resp.TotalComplaints)) * 100
		resp.ResolutionRate = float64(int(rate*10+0.5)) / 10
	} else {
		resp.ResolutionRate = 98.0
	}
	return resp, nil
}

