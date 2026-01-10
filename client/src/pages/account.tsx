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
        <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: { xs: 2, sm: 3, md: 4 }, px: { xs: 1, sm: 2 } }}>
            <Container maxWidth="lg">
                <Stack spacing={{ xs: 2, sm: 3, md: 4 }}>
                    {/* Header */}
                    <Box sx={{ textAlign: 'center', mb: 2 }}>
                        <Typography
                            variant="h3"
                            component="h1"
                            gutterBottom
                            sx={{
                                fontWeight: 700,
                                fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3rem' },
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
                            <Tab label="Profil" />
                            <Tab label="Admin" />
                        </Tabs>

                        <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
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
        <Stack spacing={{ xs: 2, sm: 3, md: 4 }}>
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
    const [vehicleForm, setVehicleForm] = useState({
        availability: '',
        status: '',
        licensePlate: '',
    });

    const [barracksForm, setBarracksForm] = useState({
        name: '',
        parkingCapacity: '',
        latitude: '',
        longitude: '',
    });

    const [firefighterForm, setFirefighterForm] = useState({
        name: '',
        surname: '',
        barrack: '',
    });

    const handleVehicleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Vehicle added:', vehicleForm);
        // TODO: Connect to backend
        alert('Vehicle added (not connected to backend)');
        setVehicleForm({ availability: '', status: '', licensePlate: '' });
    };

    const handleBarracksSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Barracks added:', barracksForm);
        // TODO: Connect to backend
        alert('Barracks added (not connected to backend)');
        setBarracksForm({ name: '', parkingCapacity: '', latitude: '', longitude: '' });
    };

    const handleFirefighterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Firefighter added:', firefighterForm);
        // TODO: Connect to backend
        alert('Pompier ajouté (non connecté au backend)');
        setFirefighterForm({ name: '', surname: '', barrack: '' });
    };

    return (
        <Stack spacing={{ xs: 2, sm: 3, md: 4 }}>
            <Box>
                <Typography variant="h4" fontWeight={600} color="primary" gutterBottom>
                    Panneau d'Administration
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Gérez les véhicules, casernes et pompiers du système
                </Typography>
            </Box>

            {/* Add Vehicle Form */}
            <Card elevation={0} sx={{ bgcolor: 'background.default', borderRadius: 2 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} color="primary" gutterBottom sx={{ mb: 3 }}>
                        Ajouter un Véhicule
                    </Typography>
                    <Box component="form" onSubmit={handleVehicleSubmit}>
                        <Stack spacing={3}>
                            <TextField
                                fullWidth
                                label="Disponibilité"
                                value={vehicleForm.availability}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, availability: e.target.value })}
                                required
                                placeholder="ex. disponible, en maintenance"
                            />
                            <TextField
                                fullWidth
                                label="Statut"
                                value={vehicleForm.status}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, status: e.target.value })}
                                required
                                placeholder="ex. actif, inactif"
                            />
                            <TextField
                                fullWidth
                                label="Plaque d'immatriculation"
                                value={vehicleForm.licensePlate}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, licensePlate: e.target.value })}
                                required
                                placeholder="ex. ABC-123"
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                >
                                    Ajouter le Véhicule
                                </Button>
                            </Box>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>

            {/* Add Barracks Form */}
            <Card elevation={0} sx={{ bgcolor: 'background.default', borderRadius: 2 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} color="primary" gutterBottom sx={{ mb: 3 }}>
                        Ajouter une Caserne
                    </Typography>
                    <Box component="form" onSubmit={handleBarracksSubmit}>
                        <Stack spacing={3}>
                            <TextField
                                fullWidth
                                label="Nom"
                                value={barracksForm.name}
                                onChange={(e) => setBarracksForm({ ...barracksForm, name: e.target.value })}
                                required
                                placeholder="ex. Caserne Lyon Centre"
                            />
                            <TextField
                                fullWidth
                                type="number"
                                label="Capacité de stationnement"
                                value={barracksForm.parkingCapacity}
                                onChange={(e) => setBarracksForm({ ...barracksForm, parkingCapacity: e.target.value })}
                                required
                                placeholder="ex. 15"
                            />
                            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Latitude"
                                    value={barracksForm.latitude}
                                    onChange={(e) => setBarracksForm({ ...barracksForm, latitude: e.target.value })}
                                    required
                                    placeholder="ex: 45.764043"
                                    inputProps={{ step: "any" }}
                                />
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Longitude"
                                    value={barracksForm.longitude}
                                    onChange={(e) => setBarracksForm({ ...barracksForm, longitude: e.target.value })}
                                    required
                                    placeholder="ex: 4.835659"
                                    inputProps={{ step: "any" }}
                                />
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                >
                                    Ajouter la Caserne
                                </Button>
                            </Box>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>

            {/* Add Firefighter Form */}
            <Card elevation={0} sx={{ bgcolor: 'background.default', borderRadius: 2 }}>
                <CardContent>
                    <Typography variant="h6" fontWeight={600} color="primary" gutterBottom sx={{ mb: 3 }}>
                        Ajouter un Pompier
                    </Typography>
                    <Box component="form" onSubmit={handleFirefighterSubmit}>
                        <Stack spacing={3}>
                            <TextField
                                fullWidth
                                label="Prénom"
                                value={firefighterForm.name}
                                onChange={(e) => setFirefighterForm({ ...firefighterForm, name: e.target.value })}
                                required
                                placeholder="ex: Jean"
                            />
                            <TextField
                                fullWidth
                                label="Nom"
                                value={firefighterForm.surname}
                                onChange={(e) => setFirefighterForm({ ...firefighterForm, surname: e.target.value })}
                                required
                                placeholder="ex: Dupont"
                            />
                            <TextField
                                fullWidth
                                label="Caserne"
                                value={firefighterForm.barrack}
                                onChange={(e) => setFirefighterForm({ ...firefighterForm, barrack: e.target.value })}
                                required
                                placeholder="ex: Caserne Lyon Centre"
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                    size="large"
                                >
                                    Ajouter le Pompier
                                </Button>
                            </Box>
                        </Stack>
                    </Box>
                </CardContent>
            </Card>

            <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                    <strong>Note:</strong> Ces formulaires ne sont pas encore connectés au backend. 
                    Les données ne seront pas sauvegardées.
                </Typography>
            </Alert>
        </Stack>
    );
}

export default Account;
