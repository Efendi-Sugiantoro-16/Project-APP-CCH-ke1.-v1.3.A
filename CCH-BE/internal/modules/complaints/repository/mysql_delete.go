package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"cch.local/backend/internal/modules/complaints"
)

func (repository *MySQLComplaintRepository) DeleteComplaint(ctx context.Context, cmd complaints.DeleteComplaintCommand) (complaints.DeleteComplaintResult, error) {
	if repository == nil || repository.db == nil {
		return complaints.DeleteComplaintResult{}, ErrRepositoryNotConfigured
	}

	if err := cmd.Validate(); err != nil {
		return complaints.DeleteComplaintResult{}, err
	}

	tx, err := repository.db.BeginTx(ctx, nil)
	if err != nil {
		return complaints.DeleteComplaintResult{}, fmt.Errorf("begin transaction: %w", err)
	}
	defer tx.Rollback()

	// Lock complaint row and check existence
	var currentStatus string
	var originOffice string
	var allTargets string
	var currentRequestStatus sql.NullString
	checkQuery := `SELECT Status_Akhir, Kantor_Asal, COALESCE(Semua_Tujuan, Kantor_Tujuan, ''), Request_Status FROM cchentri WHERE ID_Pengaduan = ? FOR UPDATE`
	err = tx.QueryRowContext(ctx, checkQuery, cmd.ComplaintID).Scan(&currentStatus, &originOffice, &allTargets, &currentRequestStatus)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return complaints.DeleteComplaintResult{}, complaints.ErrComplaintNotFound
		}
		return complaints.DeleteComplaintResult{}, fmt.Errorf("query complaint for deletion: %w", err)
	}

	now := time.Now()

	// If Hard Delete (Force) is requested (e.g. Superadmin or purging erroneously created ticket)
	if cmd.Force {
		// Clean up related rows in proper order
		if _, err := tx.ExecContext(ctx, `DELETE FROM cchentridet WHERE ID_Pengaduan = ?`, cmd.ComplaintID); err != nil {
			return complaints.DeleteComplaintResult{}, fmt.Errorf("delete cchentridet: %w", err)
		}
		if _, err := tx.ExecContext(ctx, `DELETE FROM cchentrimas WHERE ID_Pengaduan = ?`, cmd.ComplaintID); err != nil {
			return complaints.DeleteComplaintResult{}, fmt.Errorf("delete cchentrimas: %w", err)
		}
		if _, err := tx.ExecContext(ctx, `DELETE FROM cchentridok WHERE ID_Pengaduan = ?`, cmd.ComplaintID); err != nil {
			return complaints.DeleteComplaintResult{}, fmt.Errorf("delete cchentridok: %w", err)
		}
		if _, err := tx.ExecContext(ctx, `DELETE FROM cch_be_document_files WHERE complaint_id = ?`, cmd.ComplaintID); err != nil {
			return complaints.DeleteComplaintResult{}, fmt.Errorf("delete cch_be_document_files: %w", err)
		}
		if _, err := tx.ExecContext(ctx, `DELETE FROM cchfu WHERE ID_Pengaduan = ?`, cmd.ComplaintID); err != nil {
			return complaints.DeleteComplaintResult{}, fmt.Errorf("delete cchfu: %w", err)
		}
		_, _ = tx.ExecContext(ctx, `DELETE FROM cch_be_status_transition_idempotency WHERE complaint_id = ?`, cmd.ComplaintID)

		if _, err := tx.ExecContext(ctx, `DELETE FROM cchentri WHERE ID_Pengaduan = ?`, cmd.ComplaintID); err != nil {
			return complaints.DeleteComplaintResult{}, fmt.Errorf("delete cchentri: %w", err)
		}

		if err := tx.Commit(); err != nil {
			return complaints.DeleteComplaintResult{}, fmt.Errorf("commit transaction: %w", err)
		}

		return complaints.DeleteComplaintResult{
			ComplaintID: cmd.ComplaintID,
			Mode:        "deleted",
			DeletedAt:   now,
			Message:     fmt.Sprintf("Pengaduan %s berhasil dihapus permanen.", cmd.ComplaintID),
		}, nil
	}

	// Soft-delete / Cancellation
	// Completed tickets (109) cannot be cancelled without formal audit procedure
	if currentStatus == "109" {
		return complaints.DeleteComplaintResult{}, complaints.ErrCannotDeleteCompletedComplaint
	}

	actorOffice := strings.TrimSpace(cmd.ActorOfficeCode)
	if actorOffice == "" {
		actorOffice = originOffice
	}

	// Update cchentri: tandai Request_Status = '1' (Permohonan Tutup/Batal) dan sinkronkan Status_Akhir = '109'
	updateSQL := `UPDATE cchentri SET Request_Status = '1', Status_Akhir = '109', Kantor_Status = ?, Tanggal_Status = ?, Diubah_Oleh = ?, Tanggal_Ubah = ? WHERE ID_Pengaduan = ?`
	if _, err := tx.ExecContext(ctx, updateSQL, actorOffice, now, cmd.ActorUsername, now, cmd.ComplaintID); err != nil {
		return complaints.DeleteComplaintResult{}, fmt.Errorf("update complaint request status: %w", err)
	}

	// Generate unique legacy format ID_Histori (16 char: YYYYMMDDHHMMSS + 2-digit msec)
	msec := fmt.Sprintf("%02d", (now.Nanosecond()/10000000)%100)
	historyID := now.Format("20060102150405") + msec

	if strings.TrimSpace(allTargets) == "" {
		allTargets = actorOffice
	}

	reasonText := strings.TrimSpace(cmd.Reason)
	if reasonText == "" {
		reasonText = "Pengaduan dibatalkan / ditutup oleh pengguna"
	}
	historyDesc := fmt.Sprintf("Pengaduan dibatalkan: %s", reasonText)

	// Insert audit record into cchentrimas
	insertHistorySQL := `INSERT INTO cchentrimas (
		ID_Pengaduan,
		ID_Histori,
		Status_Update,
		Kantor_Asal_Update,
		Kantor_Tujuan_Update,
		Deskripsi_Update,
		Tanggal_Update,
		Petugas_Update,
		Durasi_Antar_Status
	) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`

	if _, err := tx.ExecContext(ctx, insertHistorySQL,
		cmd.ComplaintID,
		historyID,
		"109", // Status Selesai / Ditutup
		actorOffice,
		allTargets,
		historyDesc,
		now,
		cmd.ActorUsername,
		0,
	); err != nil {
		return complaints.DeleteComplaintResult{}, fmt.Errorf("insert cancellation history: %w", err)
	}

	if err := tx.Commit(); err != nil {
		return complaints.DeleteComplaintResult{}, fmt.Errorf("commit cancellation transaction: %w", err)
	}

	return complaints.DeleteComplaintResult{
		ComplaintID: cmd.ComplaintID,
		Mode:        "cancelled",
		DeletedAt:   now,
		Message:     fmt.Sprintf("Pengaduan %s berhasil dibatalkan dan ditutup.", cmd.ComplaintID),
	}, nil
}
