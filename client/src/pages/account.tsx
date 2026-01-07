import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useModal } from "@/hooks/use-modal";
import keycloak from "@/auth/keycloak";
import {
    Container,
    Box,
    Typography,
    Tabs,
    Tab,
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
} from "@mui/material";
import {
    Edit as EditIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    Lock as LockIcon,
    Security as SecurityIcon,
} from "@mui/icons-material";

interface UserProfile {
    username: string;
    email: string | null;
    name: string | null;
    firstName: string | null;
    lastName: string | null;
}

const Account = () => {

    const { user, isLoading } = useAuth();

    const { showModal } = useModal();
    
    const [activeTab, setActiveTab] = useState(0);
    const [isEditing, setIsEditing] = useState(false);
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        name: "",
    });

    // Fetch user profile on mount
    useEffect(() => {
        console.log("🔍 Account Page Debug - isLoading:", isLoading);
        console.log("🔍 Account Page Debug - user from context:", user);
        
        if (isLoading) {
            console.log("⏳ Account Page - Still loading, waiting...");
            return;
        }
        
        (async () => {
            try {
                console.log("✅ Account Page - Setting profile from user context:", user);
                
                if (!user) {
                    console.error("❌ Account Page - User is null or undefined!");
                    console.log("❌ Account Page - Keycloak authenticated:", keycloak.authenticated);
                    console.log("❌ Account Page - Keycloak token parsed:", keycloak.tokenParsed);
                    return;
                }
                
                setProfile({
                    username: user?.username || "",
                    email: user?.email || null,
                    name: user?.name || null,
                    firstName: null,
                    lastName: null,
                });
                setFormData({
                    username: user?.username || "",
                    email: user?.email || "",
                    name: user?.name || "",
                });
            } catch (error) {
                console.error("Error fetching profile:", error);
            }
        }) ();
    }, [showModal, isLoading, user]);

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
                        const token = keycloak.token;
                        const response = await fetch("http://localhost:8081/api/user/profile", {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json",
                                Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({
                                name: formData.name,
                                email: formData.email,
                            }),
                        });

                        if (!response.ok) {
                            throw new Error("Failed to update profile");
                        }

                        // Update local profile state
                        if (profile) {
                            setProfile({
                                ...profile,
                                name: formData.name,
                                email: formData.email,
                            });
                        }

                        setIsEditing(false);
                        showModal("Succès", "Vos informations ont été mises à jour !");
                    } catch (error) {
                        console.error("Error updating profile:", error);
                        showModal("Erreur", "Impossible de sauvegarder les modifications.");
                    }
                },
            }
        );
    };
    
    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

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

    if (!profile) {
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
                <Alert severity="error" sx={{ mb: 2 }}>
                    Erreur lors du chargement du profil
                </Alert>
            </Box>
        );
    }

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
                            Mon Compte
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Gérez vos informations personnelles
                        </Typography>
                    </Box>

                    {/* Main Card with Tabs */}
                    <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                        <Tabs
                            value={activeTab}
                            onChange={(_, newValue) => setActiveTab(newValue)}
                            aria-label="profile tabs"
                            sx={{
                                borderBottom: 1,
                                borderColor: 'divider',
                                bgcolor: 'background.paper',
                            }}
                        >
                            <Tab label="Profile" />
                            <Tab label="Admin" />
                        </Tabs>

                        <Box sx={{ p: 4 }}>
                            {activeTab === 0 && (
                                <ProfileTab
                                    profile={profile}
                                    formData={formData}
                                    isEditing={isEditing}
                                    handleChange={handleChange}
                                    handleEdit={handleEdit}
                                    handleSave={handleSave}
                                    handleCancel={handleCancel}
                                    showModal={showModal}
                                />
                            )}
                            {activeTab === 1 && <AdminTab />}
                        </Box>
                    </Paper>
                </Stack>
            </Container>
        </Box>
    );
}

interface ProfileTabProps {
    profile: UserProfile;
    formData: {
        username: string;
        email: string;
        name: string;
    };
    isEditing: boolean;
    handleChange: (field: string, value: string) => void;
    handleEdit: () => void;
    handleSave: () => void;
    handleCancel: () => void;
    showModal: (title: string, message: string, options?: object) => void;
} 

// Profile Tab Component
const ProfileTab = ({ profile, formData, isEditing, handleChange, handleEdit, handleSave, handleCancel, showModal }: ProfileTabProps) => {
    return (
        <Stack spacing={4}>
            {/* Profile Section */}
            <Card elevation={0} sx={{ bgcolor: 'background.default', borderRadius: 2 }}>
                <CardContent>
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
                </CardContent>
            </Card>

            {/* Security Card */}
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
                                onClick={() => showModal(
                                    "Changer le mot de passe",
                                    "Cette fonctionnalité est gérée par Keycloak. Vous serez redirigé vers la page de gestion de compte."
                                )}
                            >
                                Modifier
                            </Button>
                        </Box>
                        <Divider />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <SecurityIcon fontSize="small" color="action" />
                                <Typography variant="body1">Authentification à deux facteurs</Typography>
                            </Box>
                            <Button
                                variant="outlined"
                                size="small"
                                onClick={() => showModal(
                                    "2FA",
                                    "L'authentification à deux facteurs peut être configurée dans Keycloak."
                                )}
                            >
                                Configurer
                            </Button>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>
        </Stack>
    );
}

// Admin Tab Component
const AdminTab = () => {
    return (
        <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h4" fontWeight={600} color="primary" gutterBottom>
                Panneau d'Administration
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 4 }}>
                Contenu à venir...
            </Typography>
            <Paper
                elevation={0}
                sx={{
                    mt: 4,
                    p: 4,
                    bgcolor: 'primary.light',
                    borderRadius: 2,
                    border: 2,
                    borderColor: 'primary.main',
                }}
            >
                <Typography variant="body1" color="text.secondary">
                    Cette section contiendra les outils d'administration du système.
                </Typography>
            </Paper>
        </Box>
    );
}

export default Account;
