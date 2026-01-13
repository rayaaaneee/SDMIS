import { useState, useEffect, useCallback } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { useAuth } from "@/hooks/use-auth";
import {
    getUserProfile,
    updateUserProfile,
    changePassword,
    enable2FA,
    verify2FA,
    disable2FA,
    get2FAStatus,
    uploadProfilePicture,
    deleteProfilePicture,
    getProfilePictureBlobUrl,
    updateMyBarracks,
    getMyBarracks,
    updateMyVehicle,
    getMyVehicle,
    type UserProfile as ApiUserProfile,
    type Enable2FAResponse,
} from "@/lib/userApi";
import { getAllBarracks, getAllVehicles, type ApiBarracks as Barracks, type ApiVehicle as Vehicle } from "@/lib/adminApi";
import {
    Container,
    Box,
    Typography,
    Card,
    CardContent,
    TextField,
    Button,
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
    Tooltip,
    Slider,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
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
    Delete as DeleteIcon,
    Close as CloseIcon,
    CloudUpload as UploadIcon,
    ZoomIn as ZoomInIcon,
    ZoomOut as ZoomOutIcon,
    Crop as CropIcon,
    Check as CheckIcon,
    CameraAlt as CameraAltIcon,
    AdminPanelSettings as AdminIcon,
    Person as PersonIcon,
    CalendarToday as CalendarIcon,
    Badge as BadgeIcon,
    Home as HomeIcon,
    LocalShipping as VehicleIcon,
} from "@mui/icons-material";
import { ProfilePictureUpload } from "@/components/ProfilePictureUpload";
import { usePageTitle } from "@/hooks/use-page-title";

// Helper function to create image from URL
const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener("load", () => resolve(image));
        image.addEventListener("error", (error) => reject(error));
        image.crossOrigin = "anonymous";
        image.src = url;
    });

// Helper function to crop image
async function getCroppedImg(
    imageSrc: string,
    pixelCrop: Area
): Promise<Blob> {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("No 2d context");
    }

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
    );

    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) {
                resolve(blob);
            } else {
                reject(new Error("Canvas is empty"));
            }
        }, "image/jpeg", 0.95);
    });
}

const Profile = () => {

    usePageTitle("Profil");

    const { isLoading, refreshUser, complete2FA, check2FAStatus } = useAuth();

    const [isEditing, setIsEditing] = useState(false);
    const [profile, setProfile] = useState<ApiUserProfile | null>(null);
    const [loading, setProfileLoading] = useState(true);
    const [profilePictureBlobUrl, setProfilePictureBlobUrl] = useState<string | null>(null);
    const [isUploadingPicture, setIsUploadingPicture] = useState(false);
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
    
    // Recovery codes state
    const [recoveryCodesDialogOpen, setRecoveryCodesDialogOpen] = useState(false);
    const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);

    // Delete profile picture dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    // Barracks state (for non-admin users)
    const [barracks, setBarracks] = useState<Barracks[]>([]);
    const [myBarracks, setMyBarracks] = useState<{ id: number; name: string } | null>(null);
    const [isEditingBarracks, setIsEditingBarracks] = useState(false);
    const [selectedBarracksId, setSelectedBarracksId] = useState<number | null>(null);
    const [barracksLoading, setBarracksLoading] = useState(false);

    // Vehicle state (for non-admin users)
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [myVehicle, setMyVehicle] = useState<{ id: number; licensePlate: string } | null>(null);
    const [isEditingVehicle, setIsEditingVehicle] = useState(false);
    const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
    const [vehicleLoading, setVehicleLoading] = useState(false);

    // Profile picture preview modal state
    const [pictureModalOpen, setPictureModalOpen] = useState(false);
    const [isEditingPicture, setIsEditingPicture] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

    // Crop complete callback
    const onCropComplete = useCallback(
        (_: Area, croppedAreaPixels: Area) => {
            setCroppedAreaPixels(croppedAreaPixels);
        },
        []
    );

    // Handle saving the cropped image
    const handleSaveCroppedImage = async () => {
        if (!profilePictureBlobUrl || !croppedAreaPixels) return;

        try {
            const croppedImage = await getCroppedImg(profilePictureBlobUrl, croppedAreaPixels);
            await handleProfilePictureChange(croppedImage);
            setIsEditingPicture(false);
            // Reset crop state
            setCrop({ x: 0, y: 0 });
            setZoom(1);
        } catch (error) {
            console.error("Error cropping image:", error);
            showError("Erreur lors du recadrage de l'image");
        }
    };

    // Reset crop state when exiting edit mode
    const handleCancelCrop = () => {
        setIsEditingPicture(false);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
    };

    // 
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

    // Profile picture change handler
    const handleProfilePictureChange = async (croppedImage: Blob) => {
        if (isUploadingPicture) {
            console.log("Upload already in progress, ignoring...");
            return;
        }

        setIsUploadingPicture(true);
        try {
            const result = await uploadProfilePicture(croppedImage);
            
            // Store old blob URL for cleanup
            const oldBlobUrl = profilePictureBlobUrl;
            
            // Update local profile state with new image URL
            if (profile) {
                setProfile({
                    ...profile,
                    profilePictureUrl: result.imageUrl,
                });

                // Fetch new profile picture with auth
                try {
                    const blobUrl = await getProfilePictureBlobUrl(profile.username);
                    setProfilePictureBlobUrl(blobUrl);
                    
                    // Revoke old blob URL after new one is set
                    if (oldBlobUrl) {
                        URL.revokeObjectURL(oldBlobUrl);
                    }
                } catch (error) {
                    console.error("Error fetching new profile picture:", error);
                }
            }
            
            // Refresh user data in AuthContext
            await refreshUser();
            
            // Close edit mode if open
            setIsEditingPicture(false);
            
            showSuccess("Photo de profil mise à jour avec succès!");
        } catch (error) {
            console.error("Error uploading profile picture:", error);
            showError(error instanceof Error ? error.message : "Erreur lors du téléchargement de la photo de profil");
        } finally {
            setIsUploadingPicture(false);
        }
    };

    // Delete profile picture handler
    const handleDeleteProfilePicture = async () => {
        setIsDeleting(true);
        setDeleteError(null);
        try {
            await deleteProfilePicture();
            
            // Revoke blob URL to free memory
            if (profilePictureBlobUrl) {
                URL.revokeObjectURL(profilePictureBlobUrl);
                setProfilePictureBlobUrl(null);
            }
            
            // Update local state
            if (profile) {
                setProfile({
                    ...profile,
                    profilePictureUrl: null,
                });
            }
            
            // Refresh user data in AuthContext
            await refreshUser();
            
            setDeleteDialogOpen(false);
            showSuccess("Photo de profil supprimée avec succès!");
        } catch (error) {
            console.error("Error deleting profile picture:", error);
            setDeleteError(error instanceof Error ? error.message : "Erreur lors de la suppression de la photo de profil");
        } finally {
            setIsDeleting(false);
        }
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

                // Fetch profile picture with authentication if user has one
                if (profileData.profilePictureUrl) {
                    try {
                        const blobUrl = await getProfilePictureBlobUrl(profileData.username);
                        setProfilePictureBlobUrl(blobUrl);
                    } catch (error) {
                        console.error("Error fetching profile picture:", error);
                        // Don't block profile load if picture fetch fails
                    }
                }
                
                // For non-admin users, fetch barracks options and current assignment
                const isAdmin = profileData.roles.some(r => 
                    r.toUpperCase() === "ADMIN" || r.toUpperCase() === "FRONT_ADMIN"
                );
                
                if (!isAdmin) {
                    try {
                        const [barracksData, myBarracksData, vehiclesData, myVehicleData] = await Promise.all([
                            getAllBarracks(),
                            getMyBarracks().catch(() => null),
                            getAllVehicles(),
                            getMyVehicle().catch(() => null),
                        ]);
                        setBarracks(barracksData);
                        setMyBarracks(myBarracksData);
                        setSelectedBarracksId(myBarracksData?.id || null);
                        setVehicles(
                            vehiclesData.map((v) => ({
                                ...v,
                                availability:
                                    v.availability === "true"
                                        ? true
                                        : v.availability === "false"
                                            ? false
                                            : v.availability === undefined
                                                ? undefined
                                                : null,
                            }))
                        );
                        setMyVehicle(myVehicleData);
                        setSelectedVehicleId(myVehicleData?.id || null);
                    } catch (error) {
                        console.error("Error fetching barracks/vehicles:", error);
                    }
                }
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
                    roles: [],
                    createdAt: null,
                });
            } finally {
                setProfileLoading(false);
            }
        };

        fetchProfile();
    }, [isLoading]);

    // Cleanup blob URLs on unmount
    useEffect(() => {
        return () => {
            if (profilePictureBlobUrl) {
                URL.revokeObjectURL(profilePictureBlobUrl);
            }
        };
    }, [profilePictureBlobUrl]);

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
                setSnackbar({ open: true, message: "Aucune modification à sauvegarder", severity: "info" });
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
            showSuccess(result.message || "Vos informations ont été mises à jour !");
        } catch (error) {
            console.error("Error updating profile:", error);
            showError("Impossible de sauvegarder les modifications.");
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
            setPasswordError("Veuillez remplir tous les champs");
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("Les mots de passe ne correspondent pas");
            return;
        }



        setPasswordLoading(true);
        try {
            const result = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
            setPasswordDialogOpen(false);
            showSuccess(result.message || "Votre mot de passe a été changé avec succès !");
        } catch (error) {
            console.error("Error changing password:", error);
            const errorMessage = error instanceof Error ? error.message : "Erreur lors du changement de mot de passe. Vérifiez votre mot de passe actuel.";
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
            setTwoFAError("Veuillez entrer un code à 6 chiffres");
            return;
        }

        setTwoFALoading(true);
        try {
            const result = await verify2FA(twoFACode);
            if (result.success === "true") {
                setTwoFAEnabled(true);
                setTwoFADialogOpen(false);
                
                // Mark 2FA as verified in the current session to avoid immediate redirect
                complete2FA();
                
                // Update 2FA status in auth context
                await check2FAStatus();
                
                // Store recovery codes and show them to user
                if (result.recoveryCodes && result.recoveryCodes.length > 0) {
                    setRecoveryCodes(result.recoveryCodes);
                    setRecoveryCodesDialogOpen(true);
                }
                
                showSuccess(result.message || "L'authentification à deux facteurs a été activée avec succès !");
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
            
            // Update 2FA status in auth context
            await check2FAStatus();
            
            showSuccess(result.message || "L'authentification à deux facteurs a été désactivée !");
        } catch (error) {
            console.error("Error disabling 2FA:", error);
            setTwoFAError("Erreur lors de la désactivation de la 2FA");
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
                    Chargement...
                </Typography>
            </Box>
        );
    }

    // Always show the page, even if profile failed to load
    return (
        <Box sx={{ bgcolor: "background.default", minHeight: "100vh", py: { xs: 2, sm: 3, md: 4 }, px: { xs: 1, sm: 2 } }}>
            <style>
            {`
                #modal-picture .MuiButtonBase-root path { 
                    fill: white; 
                }
            `}
            </style>
            <Container maxWidth="lg">
                <Stack spacing={{ xs: 2, sm: 3, md: 4 }}>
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
                            Profil
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Gérez vos informations personnelles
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
                                                Chargement du profil...
                                            </Typography>
                                        </Stack>
                                    </Box>
                                ) : (
                                    <Stack spacing={3}>
                                        {/* Profile Picture Section */}
                                        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
                                            <Box sx={{ position: "relative" }}>
                                                {isUploadingPicture && (
                                                    <Box
                                                        sx={{
                                                            position: "absolute",
                                                            top: 0,
                                                            left: 0,
                                                            right: 0,
                                                            bottom: 0,
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            bgcolor: "rgba(0, 0, 0, 0.5)",
                                                            borderRadius: "50%",
                                                            zIndex: 10,
                                                        }}
                                                    >
                                                        <CircularProgress size={40} sx={{ color: "white" }} />
                                                    </Box>
                                                )}
                                                <Box
                                                    sx={{
                                                        position: 'relative',
                                                    }}
                                                >
                                                    <ProfilePictureUpload
                                                        currentImageUrl={profilePictureBlobUrl || undefined}
                                                        onImageChange={handleProfilePictureChange}
                                                    />
                                                    {/* Clickable overlay for opening modal - only covers the avatar area */}
                                                    {profilePictureBlobUrl && (
                                                        <Box
                                                            onClick={() => setPictureModalOpen(true)}
                                                            sx={{
                                                                position: 'absolute',
                                                                top: 0,
                                                                left: 0,
                                                                width: 140,
                                                                height: 140,
                                                                borderRadius: '50%',
                                                                cursor: 'pointer',
                                                                zIndex: 3,
                                                                '&:hover .zoom-icon': {
                                                                    opacity: 1,
                                                                },
                                                            }}
                                                        >
                                                            <Box
                                                                className="zoom-icon"
                                                                sx={{
                                                                    position: 'absolute',
                                                                    top: 0,
                                                                    left: 0,
                                                                    width: '100%',
                                                                    height: '100%',
                                                                    opacity: 0,
                                                                    transition: 'opacity 0.3s ease',
                                                                    bgcolor: 'rgba(0, 0, 0, 0.3)',
                                                                    borderRadius: '50%',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                }}
                                                            >
                                                                <ZoomInIcon sx={{ color: 'white', fontSize: 48 }} />
                                                            </Box>
                                                        </Box>
                                                    )}
                                                </Box>
                                                {profile?.profilePictureUrl && (
                                                    <Tooltip title="Supprimer la photo" arrow placement="left">
                                                        <IconButton
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setDeleteDialogOpen(true);
                                                            }}
                                                            component="span"
                                                            size="small"
                                                            disabled={isUploadingPicture}
                                                            sx={{
                                                                position: "absolute",
                                                                bottom: 0,
                                                                left: 0,
                                                                bgcolor: "error.main",
                                                                color: "white",
                                                                width: 40,
                                                                height: 40,
                                                                border: "3px solid",
                                                                borderColor: "background.paper",
                                                                boxShadow: 2,
                                                                zIndex: 4,
                                                                "&:hover": {
                                                                    bgcolor: "error.dark",
                                                                    transform: "scale(1.1)",
                                                                },
                                                                "&:disabled": {
                                                                    bgcolor: "grey.400",
                                                                },
                                                                transition: "all 0.2s",
                                                            }}
                                                        >
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                                {/* Camera button - outside image layout */}
                                                <Tooltip title="Changer la photo" arrow placement="right">
                                                    <IconButton
                                                        component="label"
                                                        htmlFor="profile-picture-upload"
                                                        size="small"
                                                        disabled={isUploadingPicture}
                                                        sx={{
                                                            position: "absolute",
                                                            bottom: 0,
                                                            right: 0,
                                                            bgcolor: "primary.main",
                                                            color: "white",
                                                            width: 40,
                                                            height: 40,
                                                            border: "3px solid",
                                                            borderColor: "background.paper",
                                                            boxShadow: 2,
                                                            zIndex: 4,
                                                            "&:hover": {
                                                                bgcolor: "primary.dark",
                                                                transform: "scale(1.1)",
                                                            },
                                                            "&:disabled": {
                                                                bgcolor: "grey.400",
                                                            },
                                                            transition: "all 0.2s",
                                                        }}
                                                    >
                                                        <CameraAltIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </Box>

                                        {/* Username Field (Read-only) */}
                                        <Box>
                                            <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                                Nom d'utilisateur
                                            </Typography>
                                            <Typography variant="body1" color="text.primary">
                                                {profile?.username || "Non défini"}
                                            </Typography>
                                        </Box>

                                        {/* Email Field */}
                                        <Box>
                                            <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                                E-mail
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
                                                    {profile?.email || "Non défini"}
                                                </Typography>
                                            )}
                                        </Box>

                                        {/* First Name Field */}
                                        <Box>
                                            <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                                Prénom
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
                                                    {profile?.firstName || "Non défini"}
                                                </Typography>
                                            )}
                                        </Box>

                                        {/* Last Name Field */}
                                        <Box>
                                            <Typography variant="subtitle2" color="primary" fontWeight={600} gutterBottom>
                                                Nom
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
                                                    {profile?.lastName || "Non défini"}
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

                                        {/* Barracks Section - Only for non-admin users */}
                    {profile && !profile.roles.some(r => r.toUpperCase() === "ADMIN" || r.toUpperCase() === "FRONT_ADMIN") && (
                        <Paper elevation={2} sx={{ borderRadius: 3, p: 4 }}>
                            <Card elevation={0} sx={{ bgcolor: "background.default", borderRadius: 2 }}>
                                <CardContent>
                                    <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                                        <HomeIcon color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="h6" fontWeight={600} color="primary">
                                            Caserne d'affectation
                                        </Typography>
                                    </Box>
                                    <Stack spacing={2}>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <HomeIcon fontSize="small" color="action" />
                                                <Typography variant="body1">Ma caserne</Typography>
                                            </Box>
                                            {isEditingBarracks ? (
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 300 }}>
                                                    <FormControl size="small" fullWidth>
                                                        <InputLabel>Caserne</InputLabel>
                                                        <Select
                                                            value={selectedBarracksId || ""}
                                                            label="Caserne"
                                                            onChange={(e) => setSelectedBarracksId(e.target.value ? Number(e.target.value) : null)}
                                                            disabled={barracksLoading}
                                                        >
                                                            <MenuItem value="">
                                                                <em>Aucune caserne</em>
                                                            </MenuItem>
                                                            {barracks.map((b) => (
                                                                <MenuItem key={b.id} value={b.id}>
                                                                    {b.name}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        disabled={barracksLoading}
                                                        onClick={async () => {
                                                            setBarracksLoading(true);
                                                            try {
                                                                await updateMyBarracks(selectedBarracksId);
                                                                const newBarracks = selectedBarracksId 
                                                                    ? barracks.find(b => b.id === selectedBarracksId) || null
                                                                    : null;
                                                                setMyBarracks(newBarracks ? { id: newBarracks.id, name: newBarracks.name } : null);
                                                                setIsEditingBarracks(false);
                                                                showSuccess("Caserne mise à jour avec succès");
                                                            } catch (error) {
                                                                console.error("Error updating barracks:", error);
                                                                showError(error instanceof Error ? error.message : "Erreur lors de la mise à jour de la caserne");
                                                            } finally {
                                                                setBarracksLoading(false);
                                                            }
                                                        }}
                                                    >
                                                        <SaveIcon />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        disabled={barracksLoading}
                                                        onClick={() => {
                                                            setSelectedBarracksId(myBarracks?.id || null);
                                                            setIsEditingBarracks(false);
                                                        }}
                                                    >
                                                        <CancelIcon />
                                                    </IconButton>
                                                </Box>
                                            ) : (
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                    <Chip
                                                        label={myBarracks?.name || "Non affecté"}
                                                        color={myBarracks ? "primary" : "default"}
                                                        variant={myBarracks ? "filled" : "outlined"}
                                                        size="small"
                                                        icon={<HomeIcon />}
                                                    />
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={() => setIsEditingBarracks(true)}
                                                    >
                                                        Modifier
                                                    </Button>
                                                </Box>
                                            )}
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Paper>
                    )}

                    {/* Vehicle Section - Only for non-admin users */}
                    {profile && !profile.roles.some(r => r.toUpperCase() === "ADMIN" || r.toUpperCase() === "FRONT_ADMIN") && (
                        <Paper elevation={2} sx={{ borderRadius: 3, p: 4 }}>
                            <Card elevation={0} sx={{ bgcolor: "background.default", borderRadius: 2 }}>
                                <CardContent>
                                    <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                                        <VehicleIcon color="primary" sx={{ mr: 1 }} />
                                        <Typography variant="h6" fontWeight={600} color="primary">
                                            Véhicule d'affectation
                                        </Typography>
                                    </Box>
                                    <Stack spacing={2}>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <VehicleIcon fontSize="small" color="action" />
                                                <Typography variant="body1">Mon véhicule</Typography>
                                            </Box>
                                            {isEditingVehicle ? (
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 300 }}>
                                                    <FormControl size="small" fullWidth>
                                                        <InputLabel>Véhicule</InputLabel>
                                                        <Select
                                                            value={selectedVehicleId || ""}
                                                            label="Véhicule"
                                                            onChange={(e) => setSelectedVehicleId(e.target.value ? Number(e.target.value) : null)}
                                                            disabled={vehicleLoading}
                                                        >
                                                            <MenuItem value="">
                                                                <em>Aucun véhicule</em>
                                                            </MenuItem>
                                                            {vehicles.map((v) => (
                                                                <MenuItem key={v.id} value={v.id}>
                                                                    {v.licensePlate}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                    <IconButton
                                                        size="small"
                                                        color="primary"
                                                        disabled={vehicleLoading}
                                                        onClick={async () => {
                                                            setVehicleLoading(true);
                                                            try {
                                                                await updateMyVehicle(selectedVehicleId);
                                                                const newVehicle = selectedVehicleId 
                                                                    ? vehicles.find(v => v.id === selectedVehicleId) || null
                                                                    : null;
                                                                setMyVehicle(newVehicle ? { id: newVehicle.id, licensePlate: newVehicle.licensePlate ?? "" } : null);
                                                                setIsEditingVehicle(false);
                                                                showSuccess("Véhicule mis à jour avec succès");
                                                            } catch (error) {
                                                                console.error("Error updating vehicle:", error);
                                                                showError(error instanceof Error ? error.message : "Erreur lors de la mise à jour du véhicule");
                                                            } finally {
                                                                setVehicleLoading(false);
                                                            }
                                                        }}
                                                    >
                                                        <SaveIcon />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        disabled={vehicleLoading}
                                                        onClick={() => {
                                                            setSelectedVehicleId(myVehicle?.id || null);
                                                            setIsEditingVehicle(false);
                                                        }}
                                                    >
                                                        <CancelIcon />
                                                    </IconButton>
                                                </Box>
                                            ) : (
                                                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                    <Chip
                                                        label={myVehicle?.licensePlate || "Non affecté"}
                                                        color={myVehicle ? "primary" : "default"}
                                                        variant={myVehicle ? "filled" : "outlined"}
                                                        size="small"
                                                        icon={<VehicleIcon />}
                                                    />
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={() => setIsEditingVehicle(true)}
                                                    >
                                                        Modifier
                                                    </Button>
                                                </Box>
                                            )}
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Paper>
                    )}

                    {/* Security Card */}
                    <Paper elevation={2} sx={{ borderRadius: 3, p: 4 }}>
                        <Card elevation={0} sx={{ bgcolor: "background.default", borderRadius: 2 }}>
                            <CardContent>
                                <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                                    <SecurityIcon color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="h6" fontWeight={600} color="primary">
                                        Sécurité
                                    </Typography>
                                </Box>
                                <Stack spacing={2}>
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <LockIcon fontSize="small" color="action" />
                                            <Typography variant="body1">Mot de passe</Typography>
                                        </Box>
                                        <Button variant="outlined" size="small" onClick={handlePasswordDialogOpen}>
                                            Modifier
                                        </Button>
                                    </Box>
                                    <Divider />
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <SecurityIcon fontSize="small" color="action" />
                                            <Typography variant="body1">Authentification à deux facteurs</Typography>
                                            {twoFAEnabled ? (
                                                <Chip label="Activé" color="success" size="small" icon={<CheckCircleIcon />} />
                                            ) : (
                                                <Chip label="Désactivé" color="warning" size="small" icon={<WarningIcon />} />
                                            )}
                                        </Box>
                                        <Button variant="outlined" size="small" onClick={handle2FADialogOpen}>
                                            {twoFAEnabled ? "Gérer" : "Activer"}
                                        </Button>
                                    </Box>
                                </Stack>
                            </CardContent>
                        </Card>
                    </Paper>

                    {/* Account Info Card */}
                    <Paper elevation={2} sx={{ borderRadius: 3, p: 4 }}>
                        <Card elevation={0} sx={{ bgcolor: "background.default", borderRadius: 2 }}>
                            <CardContent>
                                <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                                    <BadgeIcon color="primary" sx={{ mr: 1 }} />
                                    <Typography variant="h6" fontWeight={600} color="primary">
                                        Informations du compte
                                    </Typography>
                                </Box>
                                <Stack spacing={2}>
                                    {/* Role */}
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            {profile?.roles?.includes("admin") ? (
                                                <AdminIcon fontSize="small" color="error" />
                                            ) : (
                                                <PersonIcon fontSize="small" color="action" />
                                            )}
                                            <Typography variant="body1">Rôle</Typography>
                                        </Box>
                                        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                                            {profile?.roles?.includes("admin") ? (
                                                <Chip 
                                                    label="Administrateur" 
                                                    color="error" 
                                                    size="small" 
                                                    icon={<AdminIcon />}
                                                    sx={{ fontWeight: 600 }}
                                                />
                                            ) : (
                                                <Chip 
                                                    label="Utilisateur" 
                                                    color="primary" 
                                                    size="small" 
                                                    icon={<PersonIcon />}
                                                    variant="outlined"
                                                />
                                            )}
                                            {profile?.roles?.filter(r => r !== "admin" && r !== "user").map((role) => (
                                                <Chip 
                                                    key={role}
                                                    label={role} 
                                                    size="small" 
                                                    variant="outlined"
                                                />
                                            ))}
                                        </Box>
                                    </Box>
                                    <Divider />
                                    {/* Session time */}
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <CalendarIcon fontSize="small" color="action" />
                                            <Typography variant="body1">Dernière connexion</Typography>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary">
                                            {profile?.createdAt 
                                                ? new Date(profile.createdAt * 1000).toLocaleString('fr-FR', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })
                                                : "Non disponible"
                                            }
                                        </Typography>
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
                            } else if (e.key === "Escape") {
                                handlePasswordDialogClose();
                            }
                        }}
                    >
                        <DialogTitle>
                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <LockIcon color="primary" />
                                <Typography variant="h6">Changer le mot de passe</Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent>
                            <Stack spacing={3} sx={{ mt: 2 }}>
                                {passwordError && <Alert severity="error">{passwordError}</Alert>}
                                <TextField
                                    label="Mot de passe actuel"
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
                                    label="Nouveau mot de passe"
                                    type={showPasswords.new ? "text" : "password"}
                                    fullWidth
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                                    required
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
                                    label="Confirmer le nouveau mot de passe"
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
                    <Dialog
                        open={twoFADialogOpen}
                        onClose={handle2FADialogClose}
                        maxWidth="sm"
                        fullWidth
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                handle2FADialogClose();
                            } else if (e.key === "Enter" && !twoFALoading) {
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
                                <Typography variant="h6">Authentification à deux facteurs</Typography>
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
                                    {twoFAError && <Alert severity="error">{twoFAError}</Alert>}
                                    {twoFALoading ? (
                                        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                                            <CircularProgress />
                                        </Box>
                                    ) : twoFAData ? (
                                        <>
                                            <Alert severity="info">
                                                Scannez ce code QR avec votre application d'authentification (Google Authenticator, Authy, etc.)
                                            </Alert>
                                            <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
                                                <img
                                                    src={twoFAData.qrCode}
                                                    alt="QR Code"
                                                    style={{ maxWidth: "200px" }}
                                                />
                                            </Box>
                                            <Paper sx={{ p: 2, bgcolor: "grey.100" }}>
                                                <Typography variant="caption" color="text.secondary">
                                                    Secret manuel (si vous ne pouvez pas scanner le code QR) :
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    fontFamily="monospace"
                                                    sx={{ mt: 1, wordBreak: "break-all" }}
                                                >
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
                                    Vérifier et activer
                                </Button>
                            )}
                        </DialogActions>
                    </Dialog>

                    {/* Delete Profile Picture Confirmation Dialog */}
                    <Dialog
                        open={deleteDialogOpen}
                        onClose={() => setDeleteDialogOpen(false)}
                        maxWidth="sm"
                        fullWidth
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !isDeleting) {
                                e.preventDefault();
                                handleDeleteProfilePicture();
                            } else if (e.key === 'Escape') {
                                setDeleteDialogOpen(false);
                            }
                        }}
                    >
                        <DialogTitle>Supprimer la photo de profil</DialogTitle>
                        <DialogContent>
                            <Box sx={{ pt: 2 }}>
                                {deleteError && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {deleteError}
                                    </Alert>
                                )}
                                <Typography>
                                    Êtes-vous sûr de vouloir supprimer votre photo de profil ? Cette action ne peut pas être annulée.
                                </Typography>
                            </Box>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>
                                Annuler
                            </Button>
                            <Button
                                onClick={handleDeleteProfilePicture}
                                color="error"
                                variant="contained"
                                disabled={isDeleting}
                                sx={{ minWidth: 120 }}
                            >
                                {isDeleting ? <CircularProgress size={24} /> : "Supprimer"}
                            </Button>
                        </DialogActions>
                    </Dialog>

                    {/* Profile Picture Preview Modal */}
                    <Dialog
                        id="modal-picture"
                        open={pictureModalOpen}
                        onClose={() => setPictureModalOpen(false)}
                        maxWidth="md"
                        fullWidth
                        PaperProps={{
                            sx: {
                                bgcolor: 'transparent',
                                boxShadow: 'none',
                                overflow: 'visible',
                            }
                        }}
                        sx={{
                            '& .MuiBackdrop-root': {
                                bgcolor: 'rgba(0, 0, 0, 0.6)',
                            }
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                setPictureModalOpen(false);
                            }
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                position: 'relative',
                                p: 3,
                                bgcolor: 'rgba(255, 255, 255, 0.95)',
                                borderRadius: 3,
                                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                            }}
                        >
                            {/* Close Button */}
                            <IconButton
                                onClick={() => setPictureModalOpen(false)}
                                sx={{
                                    position: 'absolute',
                                    top: 12,
                                    right: 12,
                                    bgcolor: 'rgba(0, 0, 0, 0.5)',
                                    color: 'white',
                                    '&:hover': {
                                        bgcolor: 'rgba(0, 0, 0, 0.7)',
                                    },
                                    zIndex: 2,
                                }}
                            >
                                <CloseIcon />
                            </IconButton>

                            {/* Large Profile Picture */}
                            {isEditingPicture ? (
                                <Box sx={{ width: '100%', mb: 3 }}>
                                    <Box
                                        sx={{
                                            position: 'relative',
                                            width: '100%',
                                            height: { xs: 300, sm: 350, md: 400 },
                                            bgcolor: '#333',
                                            borderRadius: 2,
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <Cropper
                                            image={profilePictureBlobUrl || undefined}
                                            crop={crop}
                                            zoom={zoom}
                                            aspect={1}
                                            cropShape="round"
                                            showGrid={false}
                                            onCropChange={setCrop}
                                            onCropComplete={onCropComplete}
                                            onZoomChange={setZoom}
                                        />
                                    </Box>
                                    {/* Zoom Slider */}
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2, px: 2 }}>
                                        <ZoomOutIcon color="action" />
                                        <Slider
                                            value={zoom}
                                            min={1}
                                            max={3}
                                            step={0.1}
                                            onChange={(_, value) => setZoom(value as number)}
                                            sx={{ flex: 1 }}
                                        />
                                        <ZoomInIcon color="action" />
                                    </Box>
                                </Box>
                            ) : (
                                <Box
                                    component="img"
                                    src={profilePictureBlobUrl || undefined}
                                    alt="Photo de profil"
                                    sx={{
                                        width: { xs: 280, sm: 350, md: 400 },
                                        height: { xs: 280, sm: 350, md: 400 },
                                        borderRadius: '50%',
                                        objectFit: 'cover',
                                        border: '4px solid #e0e0e0',
                                        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.2)',
                                        mb: 3,
                                    }}
                                />
                            )}

                            {/* Action Buttons */}
                            <Stack direction="row" spacing={2} flexWrap="wrap" justifyContent="center">
                                {!isEditingPicture && (
                                    <Button
                                        variant="contained"
                                        startIcon={<CropIcon />}
                                        onClick={() => setIsEditingPicture(true)}
                                        sx={{
                                            bgcolor: 'secondary.main',
                                            color: 'white',
                                            '&:hover': {
                                                bgcolor: 'secondary.dark',
                                            },
                                        }}
                                    >
                                        Recadrer
                                    </Button>
                                )}
                                {isEditingPicture && (
                                    <>
                                        <Button
                                            variant="contained"
                                            color="success"
                                            startIcon={isUploadingPicture ? <CircularProgress size={20} color="inherit" /> : <CheckIcon />}
                                            onClick={handleSaveCroppedImage}
                                            disabled={isUploadingPicture}
                                        >
                                            Valider
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            onClick={handleCancelCrop}
                                            disabled={isUploadingPicture}
                                            sx={{
                                                borderColor: 'grey.400',
                                                color: 'grey.700',
                                                bgcolor: 'grey.100',
                                                '&:hover': {
                                                    borderColor: 'grey.600',
                                                    bgcolor: 'grey.200',
                                                },
                                            }}
                                        >
                                            Annuler
                                        </Button>
                                    </>
                                )}
                                <Button
                                    variant="contained"
                                    startIcon={<UploadIcon />}
                                    onClick={() => {
                                        setPictureModalOpen(false);
                                        // Trigger file input click
                                        const fileInput = document.getElementById('profile-picture-upload');
                                        if (fileInput) fileInput.click();
                                    }}
                                    sx={{
                                        bgcolor: 'primary.main',
                                        color: 'white',
                                        '&:hover': {
                                            bgcolor: 'primary.dark',
                                        },
                                    }}
                                >
                                    Changer la photo
                                </Button>
                                <Button
                                    variant="contained"
                                    color="error"
                                    startIcon={<DeleteIcon />}
                                    onClick={() => {
                                        setPictureModalOpen(false);
                                        setDeleteDialogOpen(true);
                                    }}
                                    sx={{
                                        '&:hover': {
                                            bgcolor: 'error.dark',
                                        },
                                    }}
                                >
                                    Supprimer
                                </Button>
                            </Stack>

                            {/* User Info */}
                            {profile && (
                                <Box sx={{ mt: 3, textAlign: 'center' }}>
                                    <Typography variant="h5" sx={{ color: 'text.primary', fontWeight: 600, mb: 0.5 }}>
                                        {profile.firstName && profile.lastName
                                            ? `${profile.firstName} ${profile.lastName}`
                                            : profile.name || profile.username}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                        @{profile.username}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Dialog>

                    {/* Recovery Codes Dialog */}
                    <Dialog
                        open={recoveryCodesDialogOpen}
                        onClose={() => setRecoveryCodesDialogOpen(false)}
                        maxWidth="sm"
                        fullWidth
                    >
                        <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white', pb: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <SecurityIcon />
                                <Typography variant="h6" component="span">
                                    Codes de récupération 2FA
                                </Typography>
                            </Box>
                        </DialogTitle>
                        <DialogContent sx={{ mt: 3 }}>
                            <Alert severity="warning" sx={{ mb: 3 }}>
                                <Typography variant="body2" fontWeight={600} gutterBottom>
                                    ⚠️ Important : Sauvegardez ces codes maintenant !
                                </Typography>
                                <Typography variant="body2">
                                    Ces codes ne seront affichés qu'une seule fois. Si vous perdez l'accès à votre 
                                    application d'authentification, vous pourrez utiliser ces codes pour vous connecter.
                                    Chaque code ne peut être utilisé qu'une seule fois.
                                </Typography>
                            </Alert>
                            
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                                <Stack spacing={1}>
                                    {recoveryCodes.map((code, index) => (
                                        <Box
                                            key={index}
                                            sx={{
                                                p: 1.5,
                                                bgcolor: 'white',
                                                borderRadius: 1,
                                                border: '1px solid',
                                                borderColor: 'divider',
                                                fontFamily: 'monospace',
                                                fontSize: '1.1rem',
                                                textAlign: 'center',
                                                fontWeight: 600,
                                                letterSpacing: '0.1em',
                                            }}
                                        >
                                            {code}
                                        </Box>
                                    ))}
                                </Stack>
                            </Paper>

                            <Box sx={{ mt: 2, p: 2, bgcolor: 'info.lighter', borderRadius: 1 }}>
                                <Typography variant="caption" color="info.dark">
                                    💡 <strong>Conseil :</strong> Imprimez ces codes ou sauvegardez-les dans un endroit sûr 
                                    (gestionnaire de mots de passe, coffre-fort numérique, etc.).
                                </Typography>
                            </Box>
                        </DialogContent>
                        <DialogActions sx={{ px: 3, pb: 3 }}>
                            <Button
                                variant="outlined"
                                onClick={() => {
                                    const text = recoveryCodes.join('\n');
                                    navigator.clipboard.writeText(text);
                                    showSuccess('Codes copiés dans le presse-papiers !');
                                }}
                                startIcon={<CheckIcon />}
                            >
                                Copier tous les codes
                            </Button>
                            <Button
                                variant="contained"
                                onClick={() => setRecoveryCodesDialogOpen(false)}
                                color="primary"
                            >
                                J'ai sauvegardé mes codes
                            </Button>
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
