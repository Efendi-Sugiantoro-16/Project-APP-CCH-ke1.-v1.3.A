package legacycch

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"

	"cch.local/backend/internal/modules/complaints"
	complaintrepository "cch.local/backend/internal/modules/complaints/repository"
	"cch.local/backend/internal/platform/authentication"
	"cch.local/backend/internal/platform/config"
)

// NativeGateway implements submission.TicketGateway directly using MySQL
// when external legacy CCH endpoint is disabled or points to a dev placeholder.
type NativeGateway struct {
	db            *sql.DB
	jwtSettings   config.JWTSettings
	complaintRepo *complaintrepository.MySQLComplaintRepository
}

func NewNativeGateway(db *sql.DB, jwtSettings config.JWTSettings) *NativeGateway {
	return &NativeGateway{
		db:            db,
		jwtSettings:   jwtSettings,
		complaintRepo: complaintrepository.NewMySQLComplaintRepository(db),
	}
}

func (g *NativeGateway) Login(ctx context.Context, username, password string) (string, error) {
	if g == nil || g.db == nil {
		return "", ErrUpstreamUnavailable
	}
	now := time.Now()
	notBefore := now
	expiry := notBefore.Add(600 * time.Second)
	jti := authentication.GenerateJTI()

	var office, reportTo, userLevel string
	err := g.db.QueryRowContext(ctx, "SELECT COALESCE(Office, '40005CC'), COALESCE(Report_To, ''), COALESCE(User_Level, '3') FROM cch_users WHERE Username = ? AND Activated = 'Y'", username).Scan(&office, &reportTo, &userLevel)
	if err != nil {
		office = "40005CC"
		userLevel = "3"
	}

	securityClaims := authentication.CCHSecurityClaims{
		Username:     username,
		UserID:       office,
		ParentUserID: reportTo,
		UserLevelID:  userLevel,
		Permission:   524287,
	}
	claims := authentication.CCHClaims{
		RegisteredClaims: jwt.RegisteredClaims{
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(expiry),
			NotBefore: jwt.NewNumericDate(notBefore),
			Issuer:    g.jwtSettings.Issuer,
			ID:        jti,
		},
		Security: securityClaims,
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS512, claims)
	return token.SignedString([]byte(g.jwtSettings.Secret))
}

func (g *NativeGateway) CreateComplaint(ctx context.Context, verifiedToken string, payload ComplaintPayload) (CreateComplaintResult, error) {
	if g == nil || g.complaintRepo == nil {
		return CreateComplaintResult{}, ErrUpstreamUnavailable
	}
	if err := payload.Validate(); err != nil {
		return CreateComplaintResult{}, err
	}

	cmd := complaints.CreateComplaintCommand{
		CustomerID:           payload.CustomerID,
		CustomerName:         payload.CustomerName,
		CustomerEmail:        payload.CustomerEmail,
		CustomerPhone:        payload.CustomerPhone,
		CustomerAddress:      payload.CustomerAddress,
		OriginOffice:         payload.OriginOfficeCode,
		TargetOffice:         payload.DestinationOfficeCode,
		ComplaintTypeCode:    payload.ComplaintTypeCode,
		ComplaintSourceCode:  payload.ComplaintSourceCode,
		ShipmentTypeCode:     payload.ShippingServiceCode,
		ShipmentNumber:       payload.ShipmentNumber,
		ShipmentOriginOffice: payload.ShipmentOriginOffice,
		ShipmentTargetOffice: payload.ShipmentTargetOffice,
		Summary:              payload.ComplaintSummary,
		Description:          payload.ComplaintDescription,
		CreatingOfficeCode:   payload.OriginOfficeCode,
		CreatingUsername:     "cs.pilot.dev",
	}

	result, err := g.complaintRepo.CreateComplaint(ctx, cmd)
	if err != nil {
		return CreateComplaintResult{}, fmt.Errorf("native complaint creation failed: %w", err)
	}

	return CreateComplaintResult{TicketID: result.ComplaintID}, nil
}
