package auth

// LoginRequest represents a production login request with username and password
type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

// RegisterRequest represents a new staff account registration request
type RegisterRequest struct {
	Username        string `json:"username"`
	Password        string `json:"password"`
	ConfirmPassword string `json:"confirm_password"`
	FirstName       string `json:"first_name"`
	LastName        string `json:"last_name"`
	Email           string `json:"email"`
	Phone           string `json:"phone"`
	Office          string `json:"office"`
	ReportTo        string `json:"report_to"`
	UserLevel       string `json:"user_level"`
}

// LoginResponse represents the response after successful authentication or registration
type LoginResponse struct {
	Token   string   `json:"token"`
	User    UserInfo `json:"user"`
	Message string   `json:"message,omitempty"`
}

// UserInfo contains basic user information returned after login/register
type UserInfo struct {
	Username  string `json:"username"`
	FullName  string `json:"full_name"`
	FirstName string `json:"first_name,omitempty"`
	LastName  string `json:"last_name,omitempty"`
	Email     string `json:"email"`
	Phone     string `json:"phone,omitempty"`
	Office    string `json:"office"`
	ReportTo  string `json:"report_to,omitempty"`
	Photo     string `json:"photo,omitempty"`
	Role      string `json:"role"`
	UserLevel string `json:"user_level"`
	Activated string `json:"activated"`
	Locked    string `json:"locked"`
}

// RegisterOfficeOption represents an office or regional unit option for registration
type RegisterOfficeOption struct {
	Code         string `json:"code"`
	Name         string `json:"name"`
	Abbreviation string `json:"abbreviation,omitempty"`
	Type         string `json:"type,omitempty"`
	Regional     string `json:"regional,omitempty"`
}

// RegisterRoleOption represents a selectable staff role during registration
type RegisterRoleOption struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
}

// RegisterOptionsResponse contains master lookup options for the registration form
type RegisterOptionsResponse struct {
	Regionals []RegisterOfficeOption `json:"regionals"`
	Offices   []RegisterOfficeOption `json:"offices"`
	Roles     []RegisterRoleOption   `json:"roles"`
}

// ErrorResponse represents an error response
type ErrorResponse struct {
	Error string `json:"error"`
}
