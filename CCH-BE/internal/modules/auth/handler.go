package auth

import (
	"crypto/md5"
	"crypto/subtle"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"net/mail"
	"strings"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"

	"cch.local/backend/internal/platform/authentication"
	"cch.local/backend/internal/platform/config"
)

// Handler handles authentication and registration requests
type Handler struct {
	db        *sql.DB
	jwtIssuer string
	jwtSecret string
}

// NewHandler creates a new auth handler
func NewHandler(db *sql.DB, cfg *config.Settings) *Handler {
	return &Handler{
		db:        db,
		jwtIssuer: cfg.JWT.Issuer,
		jwtSecret: cfg.JWT.Secret,
	}
}

// Login handles production login with username and password
func (h *Handler) Login(c fiber.Ctx) error {
	var req LoginRequest

	if err := json.Unmarshal(c.Body(), &req); err != nil || strings.TrimSpace(req.Username) == "" || req.Password == "" {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Username dan password wajib diisi",
		})
	}

	req.Username = strings.TrimSpace(req.Username)

	// Query user from database
	var user struct {
		Username      string
		Password      string
		FirstName     string
		LastName      string
		Email         string
		Phone         string
		Office        string
		ReportTo      string
		Photo         string
		UserLevel     string
		UserLevelName string
		Activated     string
		Locked        string
	}

	query := `
		SELECT 
			u.Username,
			u.Password,
			COALESCE(u.First_Name, ''),
			COALESCE(u.Last_Name, ''),
			COALESCE(u.Email, ''),
			COALESCE(u.Phone, ''),
			COALESCE(u.Office, ''),
			COALESCE(u.Report_To, ''),
			COALESCE(u.Photo, ''),
			COALESCE(u.User_Level, ''),
			COALESCE(ul.User_Level_Name, ''),
			COALESCE(u.Activated, 'N'),
			COALESCE(u.Locked, 'N')
		FROM cch_users u
		LEFT JOIN cch_userlevels ul ON u.User_Level = CAST(ul.User_Level_ID AS CHAR)
		WHERE u.Username = ?
		LIMIT 1
	`

	err := h.db.QueryRow(query, req.Username).Scan(
		&user.Username,
		&user.Password,
		&user.FirstName,
		&user.LastName,
		&user.Email,
		&user.Phone,
		&user.Office,
		&user.ReportTo,
		&user.Photo,
		&user.UserLevel,
		&user.UserLevelName,
		&user.Activated,
		&user.Locked,
	)

	if err == sql.ErrNoRows {
		return c.Status(fiber.StatusUnauthorized).JSON(ErrorResponse{
			Error: "Username atau password salah",
		})
	}

	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Error: "Terjadi kesalahan saat login. Silakan coba lagi",
		})
	}

	// Check if account is activated
	if user.Activated != "Y" {
		return c.Status(fiber.StatusForbidden).JSON(ErrorResponse{
			Error: "Akun Anda belum diaktifkan. Hubungi Admin IT untuk mengaktifkan akun",
		})
	}

	// Check if account is locked
	if user.Locked == "Y" {
		return c.Status(fiber.StatusForbidden).JSON(ErrorResponse{
			Error: "Akun Anda sedang terkunci. Hubungi Admin IT untuk membuka kunci akun",
		})
	}

	// Verify password (supports both modern bcrypt and legacy PHPMaker MD5 hashes)
	var passwordMatched bool

	// 1. Try modern bcrypt first
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password)); err == nil {
		passwordMatched = true
	} else {
		// 2. Try legacy MD5
		hasher := md5.New()
		hasher.Write([]byte(req.Password))
		md5Hash := hex.EncodeToString(hasher.Sum(nil))
		if subtle.ConstantTimeCompare([]byte(user.Password), []byte(md5Hash)) == 1 {
			passwordMatched = true
		}
	}

	if !passwordMatched {
		return c.Status(fiber.StatusUnauthorized).JSON(ErrorResponse{
			Error: "Username atau password salah",
		})
	}

	// Update last login time and status
	updateQuery := `
		UPDATE cch_users 
		SET Last_Login = ?, Current_Status = 'Login'
		WHERE Username = ?
	`
	_, _ = h.db.Exec(updateQuery, time.Now(), user.Username)

	fullName := strings.TrimSpace(user.FirstName + " " + user.LastName)
	if fullName == "" {
		fullName = user.Username
	}

	tokenString, err := h.signToken(user.Username, user.Office, user.ReportTo, user.UserLevel)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Error: "Gagal membuat token autentikasi",
		})
	}

	return c.Status(fiber.StatusOK).JSON(LoginResponse{
		Token: tokenString,
		User: UserInfo{
			Username:  user.Username,
			FullName:  fullName,
			FirstName: user.FirstName,
			LastName:  user.LastName,
			Email:     user.Email,
			Phone:     user.Phone,
			Office:    user.Office,
			ReportTo:  user.ReportTo,
			Photo:     user.Photo,
			Role:      user.UserLevelName,
			UserLevel: user.UserLevel,
			Activated: user.Activated,
			Locked:    user.Locked,
		},
		Message: "Login berhasil",
	})
}

// GetRegisterOptions returns regionals, offices, and roles for the registration page
func (h *Handler) GetRegisterOptions(c fiber.Ctx) error {
	if h == nil || h.db == nil {
		return c.Status(fiber.StatusServiceUnavailable).JSON(ErrorResponse{
			Error: "Layanan database tidak tersedia",
		})
	}

	// 1. Load active offices from cch_kantor
	officeRows, err := h.db.Query(`
		SELECT Kode_Kantor, Nama_Kantor, COALESCE(Singkatan, ''), COALESCE(Jenis, ''), COALESCE(Regional, '')
		FROM cch_kantor
		WHERE Apakah_Aktif = 'Y'
		ORDER BY Kode_Kantor ASC
	`)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Error: "Gagal memuat daftar kantor pos",
		})
	}
	defer officeRows.Close()

	offices := make([]RegisterOfficeOption, 0, 260)
	regionalMap := make(map[string]RegisterOfficeOption)

	for officeRows.Next() {
		var opt RegisterOfficeOption
		if err := officeRows.Scan(&opt.Code, &opt.Name, &opt.Abbreviation, &opt.Type, &opt.Regional); err != nil {
			continue
		}
		offices = append(offices, opt)
		if opt.Type == "Divre" || opt.Type == "KP" || opt.Code == "10004" || opt.Code == "10005" || opt.Code == "20004" || opt.Code == "40004" || opt.Code == "40005" || opt.Code == "50004" || opt.Code == "60004" || opt.Code == "90004" {
			regionalMap[opt.Code] = opt
		}
	}

	// Build ordered regionals list
	preferredRegionals := []string{"40005", "10004", "10005", "20004", "40004", "50004", "60004", "90004"}
	regionals := make([]RegisterOfficeOption, 0, len(regionalMap))
	seenReg := make(map[string]bool)
	for _, code := range preferredRegionals {
		if reg, ok := regionalMap[code]; ok {
			regionals = append(regionals, reg)
			seenReg[code] = true
		}
	}
	for _, opt := range offices {
		if _, isReg := regionalMap[opt.Code]; isReg && !seenReg[opt.Code] {
			regionals = append(regionals, opt)
			seenReg[opt.Code] = true
		}
	}

	// 2. Define staff roles matching cch_userlevels
	roles := []RegisterRoleOption{
		{ID: "3", Name: "Call Center (CS Officer)", Description: "Petugas Layanan Call Center & Verifikasi Intake"},
		{ID: "1", Name: "UPT (Kantor Cabang / KCU)", Description: "Petugas Penanganan Keluhan & Tindak Lanjut Kantor Pos"},
		{ID: "2", Name: "UPT dan Bandara", Description: "Petugas Operasional Kantor Pos & Penanganan Kiriman X-Ray Bandara"},
		{ID: "10", Name: "Regional", Description: "Koordinator & Monitoring Pengaduan Tingkat Regional"},
		{ID: "20", Name: "Kantor Pusat", Description: "Staf Monitoring & Kebijakan Tingkat Kantor Pusat"},
		{ID: "9", Name: "Admin UPT", Description: "Administrator Operasional Tingkat Kantor Cabang / UPT"},
	}

	return c.Status(fiber.StatusOK).JSON(RegisterOptionsResponse{
		Regionals: regionals,
		Offices:   offices,
		Roles:     roles,
	})
}

// Register handles creating a new staff account in cch_users (Legacy Register.php parity + modern JWT issuance)
func (h *Handler) Register(c fiber.Ctx) error {
	if h == nil || h.db == nil {
		return c.Status(fiber.StatusServiceUnavailable).JSON(ErrorResponse{
			Error: "Layanan database tidak tersedia",
		})
	}

	var req RegisterRequest
	if err := json.Unmarshal(c.Body(), &req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Format data pendaftaran tidak valid",
		})
	}

	req.Username = strings.TrimSpace(req.Username)
	req.FirstName = strings.TrimSpace(req.FirstName)
	req.LastName = strings.TrimSpace(req.LastName)
	req.Email = strings.TrimSpace(req.Email)
	req.Phone = strings.TrimSpace(req.Phone)
	req.Office = strings.ToUpper(strings.TrimSpace(req.Office))
	req.ReportTo = strings.ToUpper(strings.TrimSpace(req.ReportTo))
	req.UserLevel = strings.TrimSpace(req.UserLevel)

	// 1. Validate required fields
	if req.Username == "" {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Username wajib diisi",
		})
	}
	if len(req.Username) < 3 || len(req.Username) > 50 || strings.ContainsAny(req.Username, " \t\r\n") {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Username harus terdiri dari 3 hingga 50 karakter tanpa spasi",
		})
	}
	if len(req.Password) < 6 || len(req.Password) > 64 {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Password wajib diisi (minimal 6 karakter)",
		})
	}
	if req.ConfirmPassword != "" && req.Password != req.ConfirmPassword {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Konfirmasi password tidak cocok dengan password",
		})
	}
	if req.FirstName == "" {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Nama depan wajib diisi",
		})
	}
	if req.Email == "" {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Alamat email wajib diisi",
		})
	}
	if _, err := mail.ParseAddress(req.Email); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Format alamat email tidak valid",
		})
	}
	if req.Office == "" {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Kantor Pos / Unit Kerja wajib dipilih",
		})
	}

	// 2. Verify office exists in cch_kantor and resolve Report_To if not explicitly set
	var officeRegional string
	err := h.db.QueryRow("SELECT COALESCE(Regional, '40005') FROM cch_kantor WHERE Kode_Kantor = ? LIMIT 1", req.Office).Scan(&officeRegional)
	if err == sql.ErrNoRows {
		return c.Status(fiber.StatusBadRequest).JSON(ErrorResponse{
			Error: "Kode Kantor Pos tidak terdaftar di master kantor CCH",
		})
	}
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Error: "Gagal memvalidasi kode kantor pos",
		})
	}
	if req.ReportTo == "" {
		if officeRegional != "" {
			req.ReportTo = officeRegional
		} else {
			req.ReportTo = "40005"
		}
	}

	// 3. Determine allowed user_level (default to 3 for CC offices, 1 for UPT)
	allowedLevels := map[string]bool{
		"1":  true, // UPT
		"2":  true, // UPT dan Bandara
		"3":  true, // Call Center
		"9":  true, // Admin UPT
		"10": true, // Regional
		"20": true, // Kantor Pusat
	}
	if req.UserLevel == "" || !allowedLevels[req.UserLevel] {
		if strings.HasSuffix(req.Office, "CC") {
			req.UserLevel = "3"
		} else {
			req.UserLevel = "1"
		}
	}

	// 4. Check duplicate username
	var existingCount int
	if err := h.db.QueryRow("SELECT COUNT(*) FROM cch_users WHERE Username = ?", req.Username).Scan(&existingCount); err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Error: "Gagal memeriksa ketersediaan username",
		})
	}
	if existingCount > 0 {
		return c.Status(fiber.StatusConflict).JSON(ErrorResponse{
			Error: "Username '" + req.Username + "' sudah terdaftar. Silakan gunakan username lain",
		})
	}

	// 5. Hash password with bcrypt
	hashedBytes, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Error: "Gagal mengamankan password",
		})
	}
	hashedPassword := string(hashedBytes)

	now := time.Now()
	insertQuery := `
		INSERT INTO cch_users (
			Username,
			Password,
			First_Name,
			Last_Name,
			Email,
			Phone,
			User_Level,
			Report_To,
			Office,
			Activated,
			Locked,
			Current_Status,
			Last_Login,
			Date_Added,
			Added_By,
			Date_Updated,
			Updated_By,
			Display_In_CS_List
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Y', 'N', 'Login', ?, ?, ?, ?, ?, 'Y')
	`

	_, err = h.db.Exec(
		insertQuery,
		req.Username,
		hashedPassword,
		req.FirstName,
		req.LastName,
		req.Email,
		req.Phone,
		req.UserLevel,
		req.ReportTo,
		req.Office,
		now,
		now,
		req.Username,
		now,
		req.Username,
	)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Error: "Gagal menyimpan pendaftaran akun staf baru",
		})
	}

	// Lookup role name
	var roleName string
	_ = h.db.QueryRow("SELECT COALESCE(User_Level_Name, '') FROM cch_userlevels WHERE CAST(User_Level_ID AS CHAR) = ? LIMIT 1", req.UserLevel).Scan(&roleName)

	// 6. Sign JWT token for instant session login
	tokenString, err := h.signToken(req.Username, req.Office, req.ReportTo, req.UserLevel)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(ErrorResponse{
			Error: "Akun berhasil dibuat, namun gagal membuat token sesi",
		})
	}

	fullName := strings.TrimSpace(req.FirstName + " " + req.LastName)
	return c.Status(fiber.StatusCreated).JSON(LoginResponse{
		Token: tokenString,
		User: UserInfo{
			Username:  req.Username,
			FullName:  fullName,
			FirstName: req.FirstName,
			LastName:  req.LastName,
			Email:     req.Email,
			Phone:     req.Phone,
			Office:    req.Office,
			ReportTo:  req.ReportTo,
			Role:      roleName,
			UserLevel: req.UserLevel,
			Activated: "Y",
			Locked:    "N",
		},
		Message: "Registrasi akun staf CCH berhasil!",
	})
}

func (h *Handler) signToken(username, office, reportTo, userLevel string) (string, error) {
	claims := authentication.CCHClaims{
		Security: authentication.CCHSecurityClaims{
			Username:     username,
			UserID:       office,
			ParentUserID: reportTo,
			UserLevelID:  userLevel,
			Permission:   524287,
		},
		RegisteredClaims: jwt.RegisteredClaims{
			Issuer:    h.jwtIssuer,
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			ID:        authentication.GenerateJTI(),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS512, claims)
	return token.SignedString([]byte(h.jwtSecret))
}
