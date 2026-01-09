import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
    getUserProfile,
    updateUserProfile,
    changePassword,
    enable2FA,
    verify2FA,
    disable2FA,
    get2FAStatus,
    type UserProfile as ApiUserProfile,
    type Enable2FAResponse,
} from "@/lib/userApi";
import {
    Container,
    Box,
    Typography,
    Card,
    CardContent,
    TextField,
    Button,
    Avatar,
    Divider,
    CircularProgress,
    Alert,
    Paper,
    Stack,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Chip,
    Snackbar,
    InputAdornment,
    IconButton,
} from "@mui/material";
import {
    Edit as EditIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    Lock as LockIcon,
    Security as SecurityIcon,
    CheckCircle as CheckCircleIcon,
    Warning as WarningIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";

const Profile = () => {
    const { isLoading, refreshUser } = useAuth();

    const [isEditing, setIsEditing] = useState(false);
    const [profile, setProfile] = useState<ApiUserProfile | null>(null);
    const [loading, setProfileLoading] = useState(true);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        firstName: "",
        lastName: "",
    });

    // Snackbar state for notifications
    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: "success" | "error" | "info" | "warning";
    }>({ open: false, message: "", severity: "info" });

    // Password change dialog state
    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    // 2FA dialog state
    const [twoFADialogOpen, setTwoFADialogOpen] = useState(false);
    const [twoFAEnabled, setTwoFAEnabled] = useState(false);
    const [twoFAData, setTwoFAData] = useState<Enable2FAResponse | null>(null);
    const [twoFACode, setTwoFACode] = useState("");
    const [twoFAError, setTwoFAError] = useState<string | null>(null);
    const [twoFALoading, setTwoFALoading] = useState(false);
    const [twoFAStep, setTwoFAStep] = useState<"initial" | "setup" | "verify">("initial");

    // Snackbar helper functions
    const showSuccess = (message: string) => {
        setSnackbar({ open: true, message, severity: "success" });
    };

    const showError = (message: string) => {
        setSnackbar({ open: true, message, severity: "error" });
    };

    const handleCloseSnackbar = () => {
        setSnackbar((prev) => ({ ...prev, open: false }));
    };

    // Fetch user profile on mount
    useEffect(() => {
        if (isLoading) {
            return;
        }

        const fetchProfile = async () => {
            setProfileLoading(true);

            try {
                const profileData = await getUserProfile();
                setProfile(profileData);
                setFormData({
                    username: profileData.username,
                    email: profileData.email || "",
                    firstName: profileData.firstName || "",
                    lastName: profileData.lastName || "",
                });

                // Fetch 2FA status
                const twoFAStatus = await get2FAStatus();
                setTwoFAEnabled(twoFAStatus.enabled);
            } catch (err) {
                console.error("Error fetching profile:", err);
                showError("Error loading profile. Please try again.");
                // Set empty profile to allow page to display
                setProfile({
                    username: "",
                    email: null,
                    name: null,
                    firstName: null,
                    lastName: null,
                });
            } finally {
                setProfileLoading(false);
            }
        };

        fetchProfile();
    }, [isLoading]);

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        if (profile) {
            setFormData({
                username: profile.username,
                firstName: profile.firstName || "",
                lastName: profile.lastName || "",
                email: profile.email || "",
            });
        }
    };

    const handleSave = async () => {
        // Check if any changes were made
        if (profile) {
            const hasChanges = 
                formData.firstName !== (profile.firstName || "") ||
                formData.lastName !== (profile.lastName || "") ||
                formData.email !== (profile.email || "");
            
            if (!hasChanges) {
                setIsEditing(false);
                setSnackbar({ open: true, message: "No changes to save", severity: "info" });
                return;
            }
        }

        try {
            const result = await updateUserProfile({
                firstName: formData.firstName || undefined,
                lastName: formData.lastName || undefined,
                email: formData.email || undefined,
            });

            // Update local profile state
            if (profile) {
                setProfile({
                    ...profile,
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    email: formData.email,
                    name: `${formData.firstName} ${formData.lastName}`.trim() || null,
                });
            }
            // Refresh user data in AuthContext
            await refreshUser();
            setIsEditing(false);
            showSuccess(result.message || "Your information has been updated!");
        } catch (error) {
            console.error("Error updating profile:", error);
            showError("Unable to save changes.");
        }
    };

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    // Password change handlers
    const handlePasswordDialogOpen = () => {
        setPasswordDialogOpen(true);
        setPasswordError(null);
        setPasswordForm({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        });
    };

    const handlePasswordDialogClose = () => {
        setPasswordDialogOpen(false);
        setPasswordError(null);
    };

    const handlePasswordChange = async () => {
        setPasswordError(null);

        // Validation
        if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
            setPasswordError("Please fill in all fields");
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("Passwords do not match");
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordError("New password must be at least 8 characters long");
            return;
        }

        setPasswordLoading(true);
        try {
            const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
            setPasswordDialogOpen(false);
            showSuccess(result.message || "Your password has been changed successfully!");
        } catch (error) {
            console.error("Error changing password:", error);
            const errorMessage = error instanceof Error ? error.message : "Error changing password. Check your current password.";
            setPasswordError(errorMessage);
        } finally {
            setPasswordLoading(false);
        }
    };

    // 2FA handlers
    const handle2FADialogOpen = async () => {
        setTwoFADialogOpen(true);
        setTwoFAError(null);
        setTwoFACode("");

        if (twoFAEnabled) {
            setTwoFAStep("initial");
        } else {
            setTwoFAStep("setup");
            setTwoFALoading(true);
            try {
                const data = await enable2FA();
                setTwoFAData(data);
            } catch (error) {
                console.error("Error enabling 2FA:", error);
                setTwoFAError("Error enabling 2FA");
            } finally {
                setTwoFALoading(false);
            }
        }
    };

    const handle2FADialogClose = () => {
        setTwoFADialogOpen(false);
        setTwoFAError(null);
        setTwoFAStep("initial");
    };

    const handleVerify2FA = async () => {
        setTwoFAError(null);

        if (!twoFACode || twoFACode.length !== 6) {
            setTwoFAError("Please enter a 6-digit code");
            return;
        }

        setTwoFALoading(true);
        try {
            const result = await verify2FA(twoFACode);
            if (result.success === "true") {
                setTwoFAEnabled(true);
                setTwoFADialogOpen(false);
                showSuccess(result.message || "Two-factor authentication enabled successfully!");
            } else {
                setTwoFAError(result.message || "Invalid code. Please try again.");
            }
        } catch (error) {
            console.error("Error verifying 2FA:", error);
            setTwoFAError("Error verifying code");
        } finally {
            setTwoFALoading(false);
        }
    };

    const handleDisable2FA = async () => {
        setTwoFALoading(true);
        try {
            const result = await disable2FA();
            setTwoFAEnabled(false);
            setTwoFADialogOpen(false);
            showSuccess(result.message || "Two-factor authentication disabled!");
        } catch (error) {
            console.error("Error disabling 2FA:", error);
            setTwoFAError("Error disabling 2FA");
        } finally {
            setTwoFALoading(false);
        }
    };

    // Show loading state only during initial load
    if (isLoading) {
        return (
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: "100vh",
                    bgcolor: "background.default",
                }}
            >
                <CircularProgress size={60} />
                <Typography variant="h6" color="text.secondary" sx={{ mt: 3 }}>
                    Loading...
                </Typography>
            </Box>
        );
    }

    // Always show the page, even if profile failed to load
    return (
        <Box sx={{ bgcolor: "background.default", minHeight: "100vh", py: 4 }}>
            <Container maxWidth="lg">
                <Stack spacing={4}>
                    {/* Header */}
                    <Box sx={{ textAlign: "center", mb: 2 }}>
                        <Typography
                            variant="h3"
                            component="h1"
                            gutterBottom
                            sx={{
                                fontWeight: 700,
                                background: (theme) =>
                                    `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                backgroundClip: "text",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Mon Profil
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Manage your personal information
                        </Typography>
                    </Box>

                    {/* Profile Section */}
                    <Paper elevation={2} sx={{ borderRadius: 3, p: 4 }}>
                        <Card elevation={0} sx={{ bgcolor: "background.default", borderRadius: 2 }}>
                            <CardContent>
                                {loading ? (
                                    <Box
                                        sx={{
                                            display: "flex",
                                            justifyContent: "center",
                                            alignItems: "center",
                                            minHeight: 400,
                                        }}
                                    >
                                        <Stack spacing={2} alignItems="center">
                                            <CircularProgress />
                                            <Typography variant="body2" color="text.secondary">
                                                Loading profile...
                                            </Typography>
                                        </Stack>
                                    </Box>
                                ) : (
                                    <Stack spacing={3}>
                                        {/* Avatar Section */}
                                        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                                            <Avatar
                                                sx={{
                                                    width: 120,
                                                    height: 120,
                                                    bgcolor: "primary.main",
                                                    fontSize: "3rem",
                                                    fontWeight: 700,
                                                }}
                                            >
                                                {profile?.username?.charAt(0).toUpperCase() || "U"}
                                            </Avatar>
                                        </Box>

                                        {/* Username Field (Read-only) */}
                                        <Box>
                                            <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                                Username
                                            </Typography>
                                            <Typography variant="body1" color="text.primary">
                                                {profile?.username || "Not set"}
                                            </Typography>
                                        </Box>

                                        {/* Email Field */}
                                        <Box>
                                            <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                                Email
                                            </Typography>
                                            {isEditing ? (
                                                <TextField
                                                    fullWidth
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => handleChange("email", e.target.value)}
                                                    variant="outlined"
                                                />
                                            ) : (
                                                <Typography variant="body1" color="text.primary">
                                                    {profile?.email || "Not set"}
                                                </Typography>
                                            )}
                                        </Box>

                                        {/* First Name Field */}
                                        <Box>
                                            <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                                First Name
                                            </Typography>
                                            {isEditing ? (
                                                <TextField
                                                    fullWidth
                                                    type="text"
                                                    value={formData.firstName}
                                                    onChange={(e) => handleChange("firstName", e.target.value)}
                                                    variant="outlined"
                                                />
                                            ) : (
                                                <Typography variant="body1" color="text.primary">
                                                    {profile?.firstName || "Not set"}
                                                </Typography>
                                            )}
                                        </Box>

                                        {/* Last Name Field */}
                                        <Box>
                                            <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                                Last Name
                                            </Typography>
                                            {isEditing ? (
                                                <TextField
                                                    fullWidth
                                                    type="text"
                                                    value={formData.lastName}
                                                    onChange={(e) => handleChange("lastName", e.target.value)}
                                                    variant="outlined"
                                                />
                                            ) : (
                                                <Typography variant="body1" color="text.primary">
                                                    {profile?.lastName || "Not set"}
                                                </Typography>
                                            )}
                                        </Box>

                                        <Divider sx={{ my: 2 }} />

                                        {/* Action Buttons */}
                                        <Box sx={{ display: "flex", gap: 2, justifyContent: "flex-end" }}>
                                            {isEditing ? (
                                                <>
                                                    <Button
                                                        variant="outlined"
                                                        color="inherit"
                                                        startIcon={<CancelIcon />}
                                                        onClick={handleCancel}
                                                    >
                                                        Cancel
                                                    </Button>
                                                    <Button
                                                        variant="contained"
                                                        color="primary"
                                                        startIcon={<SaveIcon />}
                                                        onClick={handleSave}
                                                    >
                                                        Save
                                                    </Button>
                                                </>
                                            ) : (
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    startIcon={<EditIcon />}
                                                    onClick={handleEdit}
                                                >
                                                    Edit
                                                </Button>
                                            )}
                                        </Box>
                                    </Stack>
                                )}
                            </CardContent>
                        </Card>
                    </Paper>

                    {/* Security Card */}
                    <Paper elevation={2} sx={{ borderRadius: 3, p: 4 }}>
                        <Card elevation={0} sx={{ bgcolor: "background.default", borderRadius: 2 }}>
                            <CardContent>
                                <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                                    <SecurityIcon color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="h6" fontWeight={600} color="primary">
                                        Security
                                    </Typography>
                                </Box>
                                <Stack spacing={2}>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <LockIcon fontSize="small" color="action" />
                                            <Typography variant="body1">Password</Typography>
                                        </Box>
                                        <Button variant="outlined" size="small" onClick={handlePasswordDialogOpen}>
                                            Change
                                        </Button>
                                    </Box>
                                    <Divider />
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <SecurityIcon fontSize="small" color="action" />
                                            <Typography variant="body1">Two-Factor Authentication</Typography>
                                            {twoFAEnabled ? (
                                                <Chip label="Enabled" color="success" size="small" icon={<CheckCircleIcon />} />
                                            ) : (
                                                <Chip label="Disabled" color="warning" size="small" icon={<WarningIcon />} />
                                            )}
                                        </Box>
                                        <Button variant="outlined" size="small" onClick={handle2FADialogOpen}>
                                            {twoFAEnabled ? "Manage" : "Enable"}
                                        </Button>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Paper>

                    {/* Password Change Dialog */}
                    <Dialog
                        open={passwordDialogOpen}
                        onClose={handlePasswordDialogClose}
                        maxWidth="sm"
                        fullWidth
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !passwordLoading) {
                                e.preventDefault();
                                handlePasswordChange();
                            }
                        }}
                    >
                        <DialogTitle>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <LockIcon color="primary" />
                                <Typography variant="h6">Change Password</Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent>
                            <Stack spacing={3} sx={{ mt: 2 }}>
                                {passwordError && <Alert severity="error">{passwordError}</Alert>}
                                <TextField
                                    label="Current Password"
                                    type={showPasswords.current ? "text" : "password"}
                                    fullWidth
                                    value={passwordForm.currentPassword}
                                    onChange={(e) =>
                                        setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                                    }
                                    required
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() =>
                                                        setShowPasswords((prev) => ({ ...prev, current: !prev.current }))
                                                    }
                                                    edge="end"
                                                >
                                                    {showPasswords.current ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                <TextField
                                    label="New Password"
                                    type={showPasswords.new ? "text" : "password"}
                                    fullWidth
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                                    required
                                    helperText="At least 8 characters"
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPasswords((prev) => ({ ...prev, new: !prev.new }))}
                                                    edge="end"
                                                >
                                                    {showPasswords.new ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                <TextField
                                    label="Confirm New Password"
                                    type={showPasswords.confirm ? "text" : "password"}
                                    fullWidth
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) =>
                                        setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                                    }
                                    required
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() =>
                                                        setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))
                                                    }
                                                    edge="end"
                                                >
                                                    {showPasswords.confirm ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            </Stack>
                        </DialogContent>
                        <DialogActions sx={{ p: 3 }}>
                            <Button onClick={handlePasswordDialogClose} disabled={passwordLoading}>
                                Cancel
                            </Button>
                            <Button
                                onClick={handlePasswordChange}
                                variant="contained"
                                disabled={passwordLoading}
                                startIcon={passwordLoading ? <CircularProgress size={20} /> : <SaveIcon />}
                            >
                                Save
                            </Button>
                        </DialogActions>
                    </Dialog>

                    {/* 2FA Dialog */}
                    <Dialog
                        open={twoFADialogOpen}
                        onClose={handle2FADialogClose}
                        maxWidth="sm"
                        fullWidth
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !twoFALoading) {
                                e.preventDefault();
                                if (twoFAStep === "setup" && !twoFAEnabled && twoFAData && twoFACode) {
                                    handleVerify2FA();
                                } else if (twoFAStep === "initial" && twoFAEnabled) {
                                    handleDisable2FA();
                                }
                            }
                        }}
                    >
                        <DialogTitle>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <SecurityIcon color="primary" />
                                <Typography variant="h6">Two-Factor Authentication</Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent>
                            {twoFAStep === "initial" && twoFAEnabled && (
                                <Stack spacing={3} sx={{ mt: 2 }}>
                                    <Alert severity="success">
                                        Two-factor authentication is currently enabled on your account.
                                    </Alert>
                                    <Typography variant="body2" color="text.secondary">
                                        You can disable two-factor authentication if you no longer wish to use it.
                                    </Typography>
                                </Stack>
                            )}

                            {twoFAStep === "setup" && !twoFAEnabled && (
                                <Stack spacing={3} sx={{ mt: 2 }}>
                                    {twoFAError && <Alert severity="error">{twoFAError}</Alert>}
                                    {twoFALoading ? (
                                        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                                            <CircularProgress />
                                        </Box>
                                    ) : twoFAData ? (
                                        <>
                                            <Alert severity="info">
                                                Scan this QR code with your authentication app (Google Authenticator, Authy, etc.)
                                            </Alert>
                                            <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
                                                <img
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                                                        twoFAData.qrCode
                                                    )}`}
                                                    alt="QR Code"
                                                    style={{ maxWidth: "200px" }}
                                                />
                                            </Box>
                                            <Paper sx={{ p: 2, bgcolor: "grey.100" }}>
                                                <Typography variant="caption" color="text.secondary">
                                                    Manual secret (if you can't scan the QR code):
                                                </Typography>
                                                <Typography variant="body2" fontFamily="monospace" sx={{ mt: 1, wordBreak: "break-all" }}>
                                                    {twoFAData.secret}
                                                </Typography>
                                            </Paper>
                                            <TextField
                                                label="Verification Code"
                                                fullWidth
                                                value={twoFACode}
                                                onChange={(e) => setTwoFACode(e.target.value)}
                                                helperText="Enter the 6-digit code from your app"
                                                inputProps={{ maxLength: 6 }}
                                            />
                                        </>
                                    ) : null}
                                </Stack>
                            )}
                        </DialogContent>
                        <DialogActions sx={{ p: 3 }}>
                            <Button onClick={handle2FADialogClose} disabled={twoFALoading}>
                                Cancel
                            </Button>

                            {twoFAStep === "initial" && twoFAEnabled && (
                                <Button
                                    onClick={handleDisable2FA}
                                    variant="contained"
                                    color="error"
                                    disabled={twoFALoading}
                                    startIcon={twoFALoading ? <CircularProgress size={20} /> : null}
                                >
                                    Disable
                                </Button>
                            )}

                            {twoFAStep === "setup" && !twoFAEnabled && twoFAData && (
                                <Button
                                    onClick={handleVerify2FA}
                                    variant="contained"
                                    disabled={twoFALoading || !twoFACode}
                                    startIcon={twoFALoading ? <CircularProgress size={20} /> : <CheckCircleIcon />}
                                >
                                    Verify and Enable
                                </Button>
                            )}
                        </DialogActions>
                    </Dialog>

                    {/* Snackbar for notifications */}
                    <Snackbar
                        open={snackbar.open}
                        autoHideDuration={5000}
                        onClose={handleCloseSnackbar}
                        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    >
                        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: "100%" }}>
                            {snackbar.message}
                        </Alert>
                    </Snackbar>
                </Stack>
            </Container>
        </Box>
    );
};

export default Profile;
