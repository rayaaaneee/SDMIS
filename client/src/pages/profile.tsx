import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useModal } from "@/hooks/use-modal";
import keycloak from "@/auth/keycloak";
import { 
    getUserProfile, 
    updateUserProfile, 
    changePassword,
    enable2FA,
    verify2FA,
    disable2FA,
    get2FAStatus,
    type UserProfile as ApiUserProfile,
    type Enable2FAResponse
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
    const { user, isLoading } = useAuth();
    const { showModal } = useModal();
    
    const [isEditing, setIsEditing] = useState(false);
    const [profile, setProfile] = useState<ApiUserProfile | null>(null);
    const [loading, setProfileLoading] = useState(true);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        name: "",
    });

    // Snackbar state for notifications
    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: 'success' | 'error' | 'info' | 'warning';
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
        setSnackbar(prev => ({ ...prev, open: false }));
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
                    name: profileData.name || "",
                });

                // Fetch 2FA status
                const twoFAStatus = await get2FAStatus();
                setTwoFAEnabled(twoFAStatus.enabled);
            } catch (err) {
                console.error("Error fetching profile:", err);
                showError("Erreur lors du chargement du profil. Veuillez réessayer.");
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
                email: profile.email || "",
                name: profile.name || "",
            });
        }
    };

    const handleSave = () => {
        showModal(
            "Enregistrer les modifications",
            "Voulez-vous vraiment enregistrer ces modifications ?",
            {
                confirmText: "Enregistrer",
                cancelText: "Annuler",
                onConfirm: async () => {
                    try {
                        const result = await updateUserProfile({
                            name: formData.name || undefined,
                            email: formData.email || undefined,
                        });

                        // Update local profile state
                        if (profile) {
                            setProfile({
                                ...profile,
                                name: formData.name,
                                email: formData.email,
                            });
                        }

                        setIsEditing(false);
                        showSuccess(result.message || "Vos informations ont été mises à jour !");
                    } catch (error) {
                        console.error("Error updating profile:", error);
                        showError("Impossible de sauvegarder les modifications.");
                    }
                },
            }
        );
    };
    
    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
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
            setPasswordError("Veuillez remplir tous les champs");
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("Les mots de passe ne correspondent pas");
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordError("Le nouveau mot de passe doit contenir au moins 8 caractères");
            return;
        }

        setPasswordLoading(true);
        try {
            const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
            setPasswordDialogOpen(false);
            showSuccess(result.message || "Votre mot de passe a été modifié avec succès !");
        } catch (error) {
            console.error("Error changing password:", error);
            setPasswordError("Erreur lors du changement de mot de passe. Vérifiez votre mot de passe actuel.");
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
                setTwoFAError("Erreur lors de l'activation de 2FA");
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
            setTwoFAError("Veuillez entrer un code à 6 chiffres");
            return;
        }

        setTwoFALoading(true);
        try {
            const result = await verify2FA(twoFACode);
            if (result.success === "true") {
                setTwoFAEnabled(true);
                setTwoFADialogOpen(false);
                showSuccess(result.message || "Authentification à deux facteurs activée avec succès !");
            } else {
                setTwoFAError(result.message || "Code invalide. Veuillez réessayer.");
            }
        } catch (error) {
            console.error("Error verifying 2FA:", error);
            setTwoFAError("Erreur lors de la vérification du code");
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
            showSuccess(result.message || "Authentification à deux facteurs désactivée !");
        } catch (error) {
            console.error("Error disabling 2FA:", error);
            setTwoFAError("Erreur lors de la désactivation de 2FA");
        } finally {
            setTwoFALoading(false);
        }
    };

    // Show loading state only during initial load
    if (isLoading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    bgcolor: 'background.default',
                }}
            >
                <CircularProgress size={60} />
                <Typography variant="h6" color="text.secondary" sx={{ mt: 3 }}>
                    Chargement...
                </Typography>
            </Box>
        );
    }

    // Always show the page, even if profile failed to load
    return (
        <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
            <Container maxWidth="lg">
                <Stack spacing={4}>
                    {/* Header */}
                    <Box sx={{ textAlign: 'center', mb: 2 }}>
                        <Typography
                            variant="h3"
                            component="h1"
                            gutterBottom
                            sx={{
                                fontWeight: 700,
                                background: (theme) =>
                                    `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}
                        >
                            Mon Profil
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Gérez vos informations personnelles
                        </Typography>
                    </Box>

                    {/* Profile Section */}
                    <Paper elevation={2} sx={{ borderRadius: 3, p: 4 }}>
                        <Card elevation={0} sx={{ bgcolor: 'background.default', borderRadius: 2 }}>
                            <CardContent>
                                {loading ? (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
                                        <Stack spacing={2} alignItems="center">
                                            <CircularProgress />
                                            <Typography variant="body2" color="text.secondary">
                                                Chargement du profil...
                                            </Typography>
                                        </Stack>
                                    </Box>
                                ) : (
                                <Stack spacing={3}>
                                    {/* Avatar Section */}
                                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                                        <Avatar
                                            sx={{
                                                width: 120,
                                                height: 120,
                                                bgcolor: 'primary.main',
                                                fontSize: '3rem',
                                                fontWeight: 700,
                                            }}
                                        >
                                            {profile.username?.charAt(0).toUpperCase() || "U"}
                                        </Avatar>
                                    </Box>

                                    {/* Username Field (Read-only) */}
                                    <Box>
                                        <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                            Nom d'utilisateur
                                        </Typography>
                                        <Typography variant="body1" color="text.primary">
                                            {profile.username || "Non défini"}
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
                                                {profile.email || "Non défini"}
                                            </Typography>
                                        )}
                                    </Box>

                                    {/* Name Field */}
                                    <Box>
                                        <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                            Nom complet
                                        </Typography>
                                        {isEditing ? (
                                            <TextField
                                                fullWidth
                                                type="text"
                                                value={formData.name}
                                                onChange={(e) => handleChange("name", e.target.value)}
                                                variant="outlined"
                                            />
                                        ) : (
                                            <Typography variant="body1" color="text.primary">
                                                {profile.name || "Non défini"}
                                            </Typography>
                                        )}
                                    </Box>

                                    <Divider sx={{ my: 2 }} />

                                    {/* Action Buttons */}
                                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                                        {isEditing ? (
                                            <>
                                                <Button
                                                    variant="outlined"
                                                    color="inherit"
                                                    startIcon={<CancelIcon />}
                                                    onClick={handleCancel}
                                                >
                                                    Annuler
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    color="primary"
                                                    startIcon={<SaveIcon />}
                                                    onClick={handleSave}
                                                >
                                                    Enregistrer
                                                </Button>
                                            </>
                                        ) : (
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                startIcon={<EditIcon />}
                                                onClick={handleEdit}
                                            >
                                                Modifier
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
                        <Card elevation={0} sx={{ bgcolor: 'background.default', borderRadius: 2 }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                    <SecurityIcon color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="h6" fontWeight={600} color="primary">
                                        Sécurité
                                    </Typography>
                                </Box>
                                <Stack spacing={2}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <LockIcon fontSize="small" color="action" />
                                            <Typography variant="body1">Mot de passe</Typography>
                                        </Box>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            onClick={handlePasswordDialogOpen}
                                        >
                                            Modifier
                                        </Button>
                                    </Box>
                                    <Divider />
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <SecurityIcon fontSize="small" color="action" />
                                            <Typography variant="body1">Authentification à deux facteurs</Typography>
                                            {twoFAEnabled ? (
                                                <Chip
                                                    label="Activé"
                                                    color="success"
                                                    size="small"
                                                    icon={<CheckCircleIcon />}
                                                />
                                            ) : (
                                                <Chip
                                                    label="Désactivé"
                                                    color="warning"
                                                    size="small"
                                                    icon={<WarningIcon />}
                                                />
                                            )}
                                        </Box>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            onClick={handle2FADialogOpen}
                                        >
                                            {twoFAEnabled ? "Gérer" : "Activer"}
                                        </Button>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Paper>

                    {/* Password Change Dialog */}
                    <Dialog open={passwordDialogOpen} onClose={handlePasswordDialogClose} maxWidth="sm" fullWidth>
                        <DialogTitle>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <LockIcon color="primary" />
                                <Typography variant="h6">Changer le mot de passe</Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent>
                            <Stack spacing={3} sx={{ mt: 2 }}>
                                {passwordError && (
                                    <Alert severity="error">{passwordError}</Alert>
                                )}
                                <TextField
                                    label="Mot de passe actuel"
                                    type={showPasswords.current ? "text" : "password"}
                                    fullWidth
                                    value={passwordForm.currentPassword}
                                    onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                                    required
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                                                    edge="end"
                                                >
                                                    {showPasswords.current ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                <TextField
                                    label="Nouveau mot de passe"
                                    type={showPasswords.new ? "text" : "password"}
                                    fullWidth
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                                    required
                                    helperText="Au moins 8 caractères"
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                                                    edge="end"
                                                >
                                                    {showPasswords.new ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                <TextField
                                    label="Confirmer le nouveau mot de passe"
                                    type={showPasswords.confirm ? "text" : "password"}
                                    fullWidth
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                    required
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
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
                                Annuler
                            </Button>
                            <Button
                                onClick={handlePasswordChange}
                                variant="contained"
                                disabled={passwordLoading}
                                startIcon={passwordLoading ? <CircularProgress size={20} /> : <SaveIcon />}
                            >
                                Enregistrer
                            </Button>
                        </DialogActions>
                    </Dialog>

                    {/* 2FA Dialog */}
                    <Dialog open={twoFADialogOpen} onClose={handle2FADialogClose} maxWidth="sm" fullWidth>
                        <DialogTitle>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <SecurityIcon color="primary" />
                                <Typography variant="h6">
                                    Authentification à deux facteurs
                                </Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent>
                            {twoFAStep === "initial" && twoFAEnabled && (
                                <Stack spacing={3} sx={{ mt: 2 }}>
                                    <Alert severity="success">
                                        L'authentification à deux facteurs est actuellement activée sur votre compte.
                                    </Alert>
                                    <Typography variant="body2" color="text.secondary">
                                        Vous pouvez désactiver l'authentification à deux facteurs si vous ne souhaitez plus l'utiliser.
                                    </Typography>
                                </Stack>
                            )}
                            {twoFAStep === "setup" && !twoFAEnabled && (
                                <Stack spacing={3} sx={{ mt: 2 }}>
                                    {twoFAError && (
                                        <Alert severity="error">{twoFAError}</Alert>
                                    )}
                                    {twoFALoading ? (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                            <CircularProgress />
                                        </Box>
                                    ) : twoFAData ? (
                                        <>
                                            <Alert severity="info">
                                                Scannez ce QR code avec votre application d'authentification (Google Authenticator, Authy, etc.)
                                            </Alert>
                                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                                <img 
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(twoFAData.qrCode)}`}
                                                    alt="QR Code"
                                                    style={{ maxWidth: '200px' }}
                                                />
                                            </Box>
                                            <Paper sx={{ p: 2, bgcolor: 'grey.100' }}>
                                                <Typography variant="caption" color="text.secondary">
                                                    Secret manuel (si vous ne pouvez pas scanner le QR code) :
                                                </Typography>
                                                <Typography variant="body2" fontFamily="monospace" sx={{ mt: 1, wordBreak: 'break-all' }}>
                                                    {twoFAData.secret}
                                                </Typography>
                                            </Paper>
                                            <TextField
                                                label="Code de vérification"
                                                fullWidth
                                                value={twoFACode}
                                                onChange={(e) => setTwoFACode(e.target.value)}
                                                helperText="Entrez le code à 6 chiffres de votre application"
                                                inputProps={{ maxLength: 6 }}
                                            />
                                        </>
                                    ) : null}
                                </Stack>
                            )}
                        </DialogContent>
                        <DialogActions sx={{ p: 3 }}>
                            <Button onClick={handle2FADialogClose} disabled={twoFALoading}>
                                Annuler
                            </Button>
                            {twoFAStep === "initial" && twoFAEnabled && (
                                <Button
                                    onClick={handleDisable2FA}
                                    variant="contained"
                                    color="error"
                                    disabled={twoFALoading}
                                    startIcon={twoFALoading ? <CircularProgress size={20} /> : null}
                                >
                                    Désactiver
                                </Button>
                            )}
                            {twoFAStep === "setup" && !twoFAEnabled && twoFAData && (
                                <Button
                                    onClick={handleVerify2FA}
                                    variant="contained"
                                    disabled={twoFALoading || !twoFACode}
                                    startIcon={twoFALoading ? <CircularProgress size={20} /> : <CheckCircleIcon />}
                                >
                                    Vérifier et Activer
                                </Button>
                            )}
                        </DialogActions>
                    </Dialog>

                    {/* Snackbar for notifications */}
                    <Snackbar
                        open={snackbar.open}
                        autoHideDuration={5000}
                        onClose={handleCloseSnackbar}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    >
                        <Alert
                            onClose={handleCloseSnackbar}
                            severity={snackbar.severity}
                            variant="filled"
                            sx={{ width: '100%' }}
                        >
                            {snackbar.message}
                        </Alert>
                    </Snackbar>
                </Stack>
            </Container>
        </Box>
    );
};

export default Profile;
