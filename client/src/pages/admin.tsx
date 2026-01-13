import { useState, useEffect, useCallback, useMemo } from "react";
import {
    Container,
    Box,
    Typography,
    Card,
    CardContent,
    TextField,
    Button,
    Stack,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    CircularProgress,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Snackbar,
    Chip,
    Tooltip,
    Divider,
    Avatar,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Badge,
} from "@mui/material";

import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AirlineSeatReclineNormalIcon from '@mui/icons-material/AirlineSeatReclineNormal';
import HeightIcon from '@mui/icons-material/Height';
import ScaleIcon from '@mui/icons-material/Scale';
import EmojiTransportationIcon from '@mui/icons-material/EmojiTransportation';
import HomeIcon from '@mui/icons-material/Home';
import LocalParkingIcon from '@mui/icons-material/LocalParking';
import PublicIcon from '@mui/icons-material/Public';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import EngineeringIcon from '@mui/icons-material/Engineering';
import PeopleIcon from '@mui/icons-material/People';
import CreateVehicleDialog from "../components/CreateVehicleDialog";
import Grid from "@mui/material/Grid";
import {
    Edit as EditIcon,
    Delete as DeleteIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    Add as AddIcon,
    Person as PersonIcon,
    Badge as BadgeIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";
import type { Vehicle, Barracks, Firefighter } from "@/model/database";
import {
    getAllVehicles,
    updateVehicle,
    deleteVehicle,
    getAllBarracks,
    createBarracks,
    updateBarracks,
    deleteBarracks,
    getAllFirefighters,
    deleteFirefighter,
    getAllUsers,
    updateUserRole,
    assignUserBarracks,
    assignUserVehicle,
    getUserProfilePictureBlobUrl,
    type ApiUser,
    type UserRole,
} from "@/lib/adminApi";

const Admin = () => {
    usePageTitle("Administration");
    // Data states
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [barracks, setBarracks] = useState<Barracks[]>([]);
    const [firefighters, setFirefighters] = useState<Firefighter[]>([]);
    const [users, setUsers] = useState<ApiUser[]>([]);

    // Loading and error states
    const [loading, setLoading] = useState(true);

    // Snackbar state
    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: "success" | "error" | "info" | "warning";
    }>({ open: false, message: "", severity: "info" });

    // Edit states
    const [editingVehicle, setEditingVehicle] = useState<number | null>(null);
    const [editingBarrack, setEditingBarrack] = useState<number | null>(null);
    const [editingUser, setEditingUser] = useState<string | null>(null);

    const [editVehicleData, setEditVehicleData] = useState<Vehicle | null>(null);
    const [editBarrackData, setEditBarrackData] = useState<Barracks | null>(null);
    const [editUserData, setEditUserData] = useState<{ role: UserRole; barracksId: number | null; vehicleId: number | null } | null>(null);

    // Add modal states
    const [addVehicleOpen, setAddVehicleOpen] = useState(false);
    const [addBarrackOpen, setAddBarrackOpen] = useState(false);
    const [isAddingBarrack, setIsAddingBarrack] = useState(false);

    // Delete modal states
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<{
        type: "vehicle" | "barrack" | "firefighter";
        id: number;
        name: string;
    } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Helper functions for snackbar
    const showSuccess = (message: string) => {
        setSnackbar({ open: true, message, severity: "success" });
    };

    const showError = (message: string) => {
        setSnackbar({ open: true, message, severity: "error" });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    // Form state for CreateVehicleDialog is managed internally

    const [barracksForm, setBarracksForm] = useState({
        name: "",
        parkingCapacity: "",
        latitude: "",
        longitude: "",
    });

    // Cache for user profile pictures
    const [userPictures, setUserPictures] = useState<Record<string, string | null>>({});
    
    // State for accordion expansion
    const [expandedRoles, setExpandedRoles] = useState<string[]>(["USER", "OPERATOR", "ADMIN"]);

    const fetchAllData = useCallback(async () => {
        setLoading(true);

        try {
            const [vehiclesData, barracksData, firefightersData, usersData] = await Promise.all([
                getAllVehicles(),
                getAllBarracks(),
                getAllFirefighters(),
                getAllUsers().catch((err) => {
                    console.warn("Could not fetch users:", err);
                    return [];
                }),
            ]);

            setVehicles(vehiclesData);
            setBarracks(barracksData);
            setFirefighters(firefightersData);
            setUsers(usersData);
            
            // Load profile pictures for users
            const userPicturePromises = usersData
                .filter((u) => !!u.profilePictureUrl)
                .map(async (u) => {
                    const blobUrl = await getUserProfilePictureBlobUrl(u.username);
                    return { username: u.username, url: blobUrl };
                });

            const userPics = await Promise.all(userPicturePromises);
            const userPictureMap: Record<string, string | null> = {};
            userPics.forEach((p) => {
                userPictureMap[p.username] = p.url;
            });
            setUserPictures(userPictureMap);
        } catch (err) {
            console.error("Error fetching data:", err);
            showError("Erreur lors du chargement des données. Veuillez réessayer.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetch data on component mount
    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    // Edit handlers
    const handleEditVehicle = (vehicle: Vehicle) => {
        setEditingVehicle(vehicle.id);
        setEditVehicleData({ ...vehicle });
    };

    const handleSaveVehicle = async () => {
        if (editVehicleData && editingVehicle !== null) {
            try {
                const updated = await updateVehicle(editingVehicle, {
                    status: editVehicleData.status,
                    availability: editVehicleData.availability,
                });
                setVehicles(vehicles.map((v) => (v.id === editingVehicle ? updated : v)));
                setEditingVehicle(null);
                setEditVehicleData(null);
                showSuccess("Véhicule mis à jour avec succès");
            } catch (err) {
                console.error("Error updating vehicle:", err);
                showError("Erreur lors de la mise à jour du véhicule");
            }
        }
    };

    const handleEditBarrack = (barrack: Barracks) => {
        setEditingBarrack(barrack.id);
        setEditBarrackData({ ...barrack });
    };

    const handleSaveBarrack = async () => {
        if (editBarrackData && editingBarrack !== null) {
            try {
                const updated = await updateBarracks(editingBarrack, editBarrackData);
                setBarracks(barracks.map((b) => (b.id === editingBarrack ? updated : b)));
                setEditingBarrack(null);
                setEditBarrackData(null);
                showSuccess("Caserne mise à jour avec succès");
            } catch (err) {
                console.error("Error updating barrack:", err);
                showError("Erreur lors de la mise à jour de la caserne");
            }
        }
    };

    // User handlers
    const handleEditUser = (user: ApiUser) => {
        setEditingUser(user.username);
        // Determine primary role
        const primaryRole = user.roles.find(r => ["ADMIN", "OPERATOR", "USER"].includes(r.toUpperCase())) || "USER";
        setEditUserData({
            role: primaryRole.toUpperCase() as UserRole,
            barracksId: user.barracks?.id || null,
            vehicleId: user.vehicle?.id || null,
        });
    };

    const handleSaveUser = async () => {
        if (editUserData && editingUser) {
            try {
                // Update role
                await updateUserRole(editingUser, editUserData.role);
                
                // Update barracks
                await assignUserBarracks(editingUser, editUserData.barracksId);
                
                // Update vehicle
                await assignUserVehicle(editingUser, editUserData.vehicleId);
                
                // Refresh users
                const updatedUsers = await getAllUsers();
                setUsers(updatedUsers);
                
                setEditingUser(null);
                setEditUserData(null);
                showSuccess("Utilisateur mis à jour avec succès");
            } catch (err) {
                console.error("Error updating user:", err);
                showError(err instanceof Error ? err.message : "Erreur lors de la mise à jour de l'utilisateur");
            }
        }
    };

    // Helper to check if user is admin
    const isUserAdmin = (user: ApiUser) => {
        const upperRoles = user.roles.map(r => r.toUpperCase());
        return upperRoles.includes("ADMIN") || upperRoles.includes("FRONT_ADMIN");
    };

    // Group users by role
    const usersByRole = useMemo(() => {
        const groups: Record<string, ApiUser[]> = {
            ADMIN: [],
            OPERATOR: [],
            USER: [],
        };
        
        users.forEach((user) => {
            const upperRoles = user.roles.map(r => r.toUpperCase());
            // Check for ADMIN or FRONT_ADMIN role
            if (upperRoles.includes("ADMIN") || upperRoles.includes("FRONT_ADMIN")) {
                groups.ADMIN.push(user);
            } else if (upperRoles.includes("OPERATOR")) {
                groups.OPERATOR.push(user);
            } else {
                groups.USER.push(user);
            }
        });
        
        return groups;
    }, [users]);

    const handleAccordionChange = (role: string) => (_: React.SyntheticEvent, isExpanded: boolean) => {
        setExpandedRoles(prev => 
            isExpanded 
                ? [...prev, role]
                : prev.filter(r => r !== role)
        );
    };

    const getRoleIcon = (role: string) => {
        switch (role) {
            case "ADMIN":
                return <AdminPanelSettingsIcon />;
            case "OPERATOR":
                return <EngineeringIcon />;
            default:
                return <PeopleIcon />;
        }
    };

    const getRoleColor = (role: string): "error" | "warning" | "primary" | "default" => {
        switch (role) {
            case "ADMIN":
                return "error";
            case "OPERATOR":
                return "warning";
            default:
                return "primary";
        }
    };

    const getRoleLabel = (role: string) => {
        switch (role) {
            case "ADMIN":
                return "Administrateurs";
            case "OPERATOR":
                return "Opérateurs";
            default:
                return "Utilisateurs (Pompiers)";
        }
    };

    // Delete handlers
    const openDeleteModal = (type: "vehicle" | "barrack" | "firefighter", id: number, name: string) => {
        setDeleteTarget({ type, id, name });
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!deleteTarget || isDeleting) return;

        setIsDeleting(true);
        try {
            switch (deleteTarget.type) {
                case "vehicle":
                    await deleteVehicle(deleteTarget.id);
                    setVehicles(vehicles.filter((v) => v.id !== deleteTarget.id));
                    showSuccess("Véhicule supprimé avec succès");
                    break;
                case "barrack":
                    await deleteBarracks(deleteTarget.id);
                    setBarracks(barracks.filter((b) => b.id !== deleteTarget.id));
                    showSuccess("Caserne supprimée avec succès");
                    break;
                case "firefighter":
                    await deleteFirefighter(deleteTarget.id);
                    setFirefighters(firefighters.filter((f) => f.id !== deleteTarget.id));
                    showSuccess("Pompier supprimé avec succès");
                    break;
            }
        } catch (err) {
            console.error("Error deleting:", err);
            showError("Erreur lors de la suppression");
        } finally {
            setIsDeleting(false);
            setDeleteModalOpen(false);
            setDeleteTarget(null);
        }
    };

    // Add handlers
    // handleAddVehicle is now handled by CreateVehicleDialog

    const handleAddBarrack = async () => {
        if (
            !barracksForm.name.trim() ||
            !barracksForm.parkingCapacity ||
            !barracksForm.latitude ||
            !barracksForm.longitude
        ) {
            showError("Veuillez remplir tous les champs");
            return;
        }

        if (isAddingBarrack) return;

        setIsAddingBarrack(true);
        try {
            const newBarrack = await createBarracks({
                name: barracksForm.name,
                parkingCapacity: Number(barracksForm.parkingCapacity),
                latitude: Number(barracksForm.latitude),
                longitude: Number(barracksForm.longitude),
            });
            setBarracks([...barracks, newBarrack]);
            setBarracksForm({ name: "", parkingCapacity: "", latitude: "", longitude: "" });
            setAddBarrackOpen(false);
            showSuccess("Caserne ajoutée avec succès");
        } catch (err) {
            console.error("Error adding barrack:", err);
            showError("Erreur lors de l'ajout de la caserne");
        } finally {
            setIsAddingBarrack(false);
        }
    };

    return (
        <Box sx={{ bgcolor: "background.default", minHeight: "100vh", py: { xs: 2, sm: 3, md: 4 }, px: { xs: 1, sm: 2 } }}>
            <Container maxWidth="xl">
                <Stack spacing={{ xs: 2, sm: 3, md: 4 }}>
                    {/* Header */}
                    <Box sx={{ textAlign: "center", mb: { xs: 1, sm: 2 } }}>
                        <Typography
                            variant="h3"
                            component="h1"
                            gutterBottom
                            sx={{
                                fontSize: { xs: "1.75rem", sm: "2.5rem", md: "3rem" },
                                fontWeight: 700,
                                background: (theme) =>
                                    `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                backgroundClip: "text",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Administration
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Gérer les véhicules, casernes et utilisateurs du système
                        </Typography>
                    </Box>

                    {/* Snackbar for notifications */}
                    <Snackbar
                        open={snackbar.open}
                        autoHideDuration={3000}
                        onClose={handleCloseSnackbar}
                        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    >
                        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} variant="filled" sx={{ width: "100%" }}>
                            {snackbar.message}
                        </Alert>
                    </Snackbar>

                    {/* Loading State */}
                    {loading ? (
                        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <>
                            {/* Vehicles Grid */}
                            <Box>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                    <Typography variant="h5" fontWeight={600} color="primary">
                                        Véhicules
                                    </Typography>
                                </Box>
                                <Grid container spacing={2}>
                                    {vehicles.map((vehicle: Vehicle) => (
                                        <Grid key={vehicle.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                            <Card elevation={3} sx={{ borderRadius: 2 }}>
                                                <CardContent sx={{ pb: 2 }}>
                                                    {editingVehicle === vehicle.id ? (
                                                        <Stack spacing={2}>
                                                            <TextField size="small" label="Nom radio" value={editVehicleData?.radioName || ""} onChange={e => setEditVehicleData({ ...editVehicleData!, radioName: e.target.value })} />
                                                            <TextField size="small" label="Type" value={editVehicleData?.type || ""} onChange={e => setEditVehicleData({ ...editVehicleData!, type: e.target.value })} />
                                                            <TextField size="small" label="Plaque d'immatriculation" value={editVehicleData?.licensePlate || ""} onChange={e => setEditVehicleData({ ...editVehicleData!, licensePlate: e.target.value })} />
                                                            <TextField size="small" label="Disponibilité" value={editVehicleData?.availability || ""} onChange={e => setEditVehicleData({ ...editVehicleData!, availability: e.target.value })} />
                                                            <TextField size="small" label="Statut" value={editVehicleData?.status || ""} onChange={e => setEditVehicleData({ ...editVehicleData!, status: e.target.value })} />
                                                            <TextField size="small" label="Capacité eau (L)" type="number" value={editVehicleData?.waterCapacity ?? ""} onChange={e => setEditVehicleData({ ...editVehicleData!, waterCapacity: Number(e.target.value) })} />
                                                            <TextField size="small" label="Portée échelle (m)" type="number" value={editVehicleData?.porteeEchelle ?? ""} onChange={e => setEditVehicleData({ ...editVehicleData!, porteeEchelle: Number(e.target.value) })} />
                                                            <TextField size="small" label="Places assises" type="number" value={editVehicleData?.placesAssis ?? ""} onChange={e => setEditVehicleData({ ...editVehicleData!, placesAssis: Number(e.target.value) })} />
                                                            <TextField size="small" label="Hauteur (m)" type="number" value={editVehicleData?.height ?? ""} onChange={e => setEditVehicleData({ ...editVehicleData!, height: Number(e.target.value) })} />
                                                            <TextField size="small" label="Poids (tonnes)" type="number" value={editVehicleData?.weight ?? ""} onChange={e => setEditVehicleData({ ...editVehicleData!, weight: Number(e.target.value) })} />
                                                            <TextField size="small" label="Médicalisé" value={editVehicleData?.estMedicalise ? "Oui" : "Non"} onChange={e => setEditVehicleData({ ...editVehicleData!, estMedicalise: e.target.value === "Oui" })} />
                                                            <TextField size="small" label="Latitude" type="number" value={editVehicleData?.latitude ?? ""} onChange={e => setEditVehicleData({ ...editVehicleData!, latitude: Number(e.target.value) })} />
                                                            <TextField size="small" label="Longitude" type="number" value={editVehicleData?.longitude ?? ""} onChange={e => setEditVehicleData({ ...editVehicleData!, longitude: Number(e.target.value) })} />
                                                            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                                                                <IconButton size="small" color="primary" onClick={handleSaveVehicle}>
                                                                    <SaveIcon />
                                                                </IconButton>
                                                                <IconButton size="small" onClick={() => setEditingVehicle(null)}>
                                                                    <CancelIcon />
                                                                </IconButton>
                                                            </Box>
                                                        </Stack>
                                                    ) : (
                                                        <Stack spacing={1}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                                <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                                                                    <DirectionsCarIcon />
                                                                </Avatar>
                                                                <Typography variant="h6" fontWeight={600} sx={{ flex: 1 }}>{vehicle.radioName}</Typography>
                                                                <Chip
                                                                    icon={vehicle.availability === 'available' ? <CheckCircleIcon color="success" /> : <CancelIcon color="error" />}
                                                                    label={vehicle.availability === 'available' ? 'Disponible' : 'Indispo'}
                                                                    color={vehicle.availability === 'available' ? 'success' : 'error'}
                                                                    size="small"
                                                                />
                                                            </Box>
                                                            <Divider sx={{ mb: 1 }} />
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <Tooltip title="Type de véhicule"><LocalFireDepartmentIcon color="warning" /></Tooltip>
                                                                <Typography variant="body2"><strong>{vehicle.type}</strong></Typography>
                                                                <Tooltip title="Statut"><EmojiTransportationIcon color="info" /></Tooltip>
                                                                <Typography variant="body2">{vehicle.status}</Typography>
                                                            </Stack>
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <Tooltip title="Plaque d'immatriculation"><DirectionsCarIcon color="action" /></Tooltip>
                                                                <Typography variant="body2">{vehicle.licensePlate}</Typography>
                                                            </Stack>
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <Tooltip title="Capacité eau"><WaterDropIcon color="primary" /></Tooltip>
                                                                <Typography variant="body2">{vehicle.waterCapacity ?? '-'} L</Typography>
                                                                <Tooltip title="Portée échelle"><HeightIcon color="secondary" /></Tooltip>
                                                                <Typography variant="body2">{vehicle.porteeEchelle ?? '-'} m</Typography>
                                                            </Stack>
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <Tooltip title="Places assises"><AirlineSeatReclineNormalIcon color="primary" /></Tooltip>
                                                                <Typography variant="body2">{vehicle.placesAssis ?? '-'}</Typography>
                                                                <Tooltip title="Hauteur"><HeightIcon color="disabled" /></Tooltip>
                                                                <Typography variant="body2">{vehicle.height ?? '-'} m</Typography>
                                                                <Tooltip title="Poids"><ScaleIcon color="disabled" /></Tooltip>
                                                                <Typography variant="body2">{vehicle.weight ?? '-'} t</Typography>
                                                            </Stack>
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <Tooltip title="Médicalisé"><LocalHospitalIcon color={vehicle.estMedicalise ? 'success' : 'disabled'} /></Tooltip>
                                                                <Typography variant="body2">{vehicle.estMedicalise ? 'Oui' : 'Non'}</Typography>
                                                            </Stack>
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <Tooltip title="Position"><LocationOnIcon color="error" /></Tooltip>
                                                                <Typography variant="body2">{vehicle.latitude ?? '-'}, {vehicle.longitude ?? '-'}</Typography>
                                                            </Stack>
                                                            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 2 }}>
                                                                <IconButton size="small" color="primary" onClick={() => handleEditVehicle(vehicle)}>
                                                                    <EditIcon />
                                                                </IconButton>
                                                                <IconButton size="small" color="error" onClick={() => openDeleteModal("vehicle", vehicle.id, vehicle.licensePlate)}>
                                                                    <DeleteIcon />
                                                                </IconButton>
                                                            </Box>
                                                        </Stack>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                    {/* Add Button */}
                                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                                        <Card
                                            elevation={3}
                                            sx={{
                                                borderRadius: 2,
                                                border: "2px dashed",
                                                borderColor: "primary.main",
                                                bgcolor: "transparent",
                                                cursor: "pointer",
                                                "&:hover": { bgcolor: "action.hover" },
                                            }}
                                            onClick={() => setAddVehicleOpen(true)}
                                        >
                                            <CardContent
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    minHeight: 180,
                                                }}
                                            >
                                                <IconButton color="primary" size="large">
                                                    <AddIcon fontSize="large" />
                                                </IconButton>
                                                <Typography variant="body1" color="primary" fontWeight={500}>
                                                    Ajouter un véhicule
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                </Grid>
                            </Box>

                            {/* Barracks Grid */}
                            <Box>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                    <Typography variant="h5" fontWeight={600} color="primary">
                                        Casernes
                                    </Typography>
                                </Box>
                                <Grid container spacing={2}>
                                    {barracks.map((barrack) => (
                                        <Grid key={barrack.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                            <Card elevation={3} sx={{ borderRadius: 2 }}>
                                                <CardContent sx={{ pb: 2 }}>
                                                    {editingBarrack === barrack.id ? (
                                                        <Stack spacing={2}>
                                                            <TextField
                                                                size="small"
                                                                label="Nom"
                                                                value={editBarrackData?.name || ""}
                                                                onChange={(e) =>
                                                                    setEditBarrackData({ ...editBarrackData!, name: e.target.value })
                                                                }
                                                            />
                                                            <TextField
                                                                size="small"
                                                                type="number"
                                                                label="Capacité de stationnement"
                                                                value={editBarrackData?.parkingCapacity || ""}
                                                                onChange={(e) =>
                                                                    setEditBarrackData({
                                                                        ...editBarrackData!,
                                                                        parkingCapacity: Number(e.target.value),
                                                                    })
                                                                }
                                                            />
                                                            <TextField
                                                                size="small"
                                                                type="number"
                                                                label="Latitude"
                                                                value={editBarrackData?.latitude || ""}
                                                                onChange={(e) =>
                                                                    setEditBarrackData({
                                                                        ...editBarrackData!,
                                                                        latitude: Number(e.target.value),
                                                                    })
                                                                }
                                                                inputProps={{ step: "any" }}
                                                            />
                                                            <TextField
                                                                size="small"
                                                                type="number"
                                                                label="Longitude"
                                                                value={editBarrackData?.longitude || ""}
                                                                onChange={(e) =>
                                                                    setEditBarrackData({
                                                                        ...editBarrackData!,
                                                                        longitude: Number(e.target.value),
                                                                    })
                                                                }
                                                                inputProps={{ step: "any" }}
                                                            />
                                                            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                                                                <IconButton size="small" color="primary" onClick={handleSaveBarrack}>
                                                                    <SaveIcon />
                                                                </IconButton>
                                                                <IconButton size="small" onClick={() => setEditingBarrack(null)}>
                                                                    <CancelIcon />
                                                                </IconButton>
                                                            </Box>
                                                        </Stack>
                                                    ) : (
                                                        <Stack spacing={1}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                                <Avatar sx={{ bgcolor: 'success.main', width: 36, height: 36 }}>
                                                                    <HomeIcon />
                                                                </Avatar>
                                                                <Typography variant="h6" fontWeight={600} sx={{ flex: 1 }}>
                                                                    {barrack.name}
                                                                </Typography>
                                                            </Box>
                                                            <Divider sx={{ mb: 1 }} />
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <Tooltip title="Capacité de stationnement">
                                                                    <LocalParkingIcon color="primary" />
                                                                </Tooltip>
                                                                <Typography variant="body2">
                                                                    {barrack.parkingCapacity} places
                                                                </Typography>
                                                            </Stack>
                                                            <Stack direction="row" spacing={1} alignItems="center">
                                                                <Tooltip title="Position GPS">
                                                                    <PublicIcon color="info" />
                                                                </Tooltip>
                                                                <Typography variant="body2">
                                                                    {barrack.latitude?.toFixed(6)}, {barrack.longitude?.toFixed(6)}
                                                                </Typography>
                                                            </Stack>
                                                            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 2 }}>
                                                                <IconButton size="small" color="primary" onClick={() => handleEditBarrack(barrack)}>
                                                                    <EditIcon />
                                                                </IconButton>
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => openDeleteModal("barrack", barrack.id, barrack.name)}
                                                                >
                                                                    <DeleteIcon />
                                                                </IconButton>
                                                            </Box>
                                                        </Stack>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                    {/* Add Button */}
                                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                                        <Card
                                            elevation={3}
                                            sx={{
                                                borderRadius: 2,
                                                border: "2px dashed",
                                                borderColor: "primary.main",
                                                bgcolor: "transparent",
                                                cursor: "pointer",
                                                "&:hover": { bgcolor: "action.hover" },
                                            }}
                                            onClick={() => setAddBarrackOpen(true)}
                                        >
                                            <CardContent
                                                sx={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    minHeight: 180,
                                                }}
                                            >
                                                <IconButton color="primary" size="large">
                                                    <AddIcon fontSize="large" />
                                                </IconButton>
                                                <Typography variant="body1" color="primary" fontWeight={500}>
                                                    Ajouter une caserne
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                </Grid>
                            </Box>

                            {/* Users Section - Grouped by Role */}
                            <Box>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                    <Typography variant="h5" fontWeight={600} color="primary">
                                        Utilisateurs
                                    </Typography>
                                    <Chip 
                                        label={`${users.length} utilisateur${users.length > 1 ? 's' : ''}`}
                                        color="primary"
                                        variant="outlined"
                                    />
                                </Box>
                                
                                {users.length === 0 ? (
                                    <Alert severity="info">
                                        Aucun utilisateur trouvé. Vérifiez que vous avez les droits administrateur.
                                    </Alert>
                                ) : (
                                    <Stack spacing={2}>
                                        {(["ADMIN", "OPERATOR", "USER"] as const).map((role) => (
                                            <Accordion 
                                                key={role}
                                                expanded={expandedRoles.includes(role)}
                                                onChange={handleAccordionChange(role)}
                                                sx={{ 
                                                    borderRadius: 2, 
                                                    '&:before': { display: 'none' },
                                                    boxShadow: 2,
                                                }}
                                            >
                                                <AccordionSummary
                                                    expandIcon={<ExpandMoreIcon />}
                                                    sx={{
                                                        bgcolor: 'background.paper',
                                                        borderRadius: 2,
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                        {getRoleIcon(role)}
                                                        <Typography variant="h6" fontWeight={600}>
                                                            {getRoleLabel(role)}
                                                        </Typography>
                                                        <Badge 
                                                            badgeContent={usersByRole[role].length} 
                                                            color={getRoleColor(role)}
                                                            sx={{ ml: 1 }}
                                                        />
                                                    </Box>
                                                </AccordionSummary>
                                                <AccordionDetails sx={{ pt: 2 }}>
                                                    {usersByRole[role].length === 0 ? (
                                                        <Typography color="text.secondary" sx={{ fontStyle: 'italic' }}>
                                                            Aucun utilisateur dans cette catégorie
                                                        </Typography>
                                                    ) : (
                                                        <Grid container spacing={2}>
                                                            {usersByRole[role].map((user) => (
                                                                <Grid key={user.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                                                    <Card elevation={2} sx={{ borderRadius: 2, height: '100%' }}>
                                                                        <CardContent>
                                                                            {editingUser === user.username ? (
                                                                                <Stack spacing={2}>
                                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                                                                        <Avatar
                                                                                            src={userPictures[user.username] ?? undefined}
                                                                                            sx={{ width: 48, height: 48 }}
                                                                                        >
                                                                                            <PersonIcon />
                                                                                        </Avatar>
                                                                                        <Typography variant="subtitle1" fontWeight={600}>
                                                                                            {user.firstName} {user.lastName}
                                                                                        </Typography>
                                                                                    </Box>
                                                                                    <FormControl size="small" fullWidth>
                                                                                        <InputLabel>Rôle</InputLabel>
                                                                                        <Select
                                                                                            value={editUserData?.role || "USER"}
                                                                                            label="Rôle"
                                                                                            onChange={(e) =>
                                                                                                setEditUserData({
                                                                                                    ...editUserData!,
                                                                                                    role: e.target.value as UserRole,
                                                                                                })
                                                                                            }
                                                                                        >
                                                                                            <MenuItem value="USER">Utilisateur (Pompier)</MenuItem>
                                                                                            <MenuItem value="OPERATOR">Opérateur</MenuItem>
                                                                                        </Select>
                                                                                    </FormControl>
                                                                                    {/* Caserne field only for non-admin users */}
                                                                                    {!isUserAdmin(user) && (
                                                                                        <FormControl size="small" fullWidth>
                                                                                            <InputLabel>Caserne</InputLabel>
                                                                                            <Select
                                                                                                value={editUserData?.barracksId || ""}
                                                                                                label="Caserne"
                                                                                                onChange={(e) => {
                                                                                                    const barracksId = e.target.value ? Number(e.target.value) : null;
                                                                                                    setEditUserData({
                                                                                                        ...editUserData!,
                                                                                                        barracksId,
                                                                                                    });
                                                                                                }}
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
                                                                                    )}
                                                                                    {/* Vehicle field only for non-admin users */}
                                                                                    {!isUserAdmin(user) && (
                                                                                        <FormControl size="small" fullWidth>
                                                                                            <InputLabel>Véhicule</InputLabel>
                                                                                            <Select
                                                                                                value={editUserData?.vehicleId || ""}
                                                                                                label="Véhicule"
                                                                                                onChange={(e) => {
                                                                                                    const vehicleId = e.target.value ? Number(e.target.value) : null;
                                                                                                    setEditUserData({
                                                                                                        ...editUserData!,
                                                                                                        vehicleId,
                                                                                                    });
                                                                                                }}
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
                                                                                    )}
                                                                                    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                                                                                        <IconButton size="small" color="primary" onClick={handleSaveUser}>
                                                                                            <SaveIcon />
                                                                                        </IconButton>
                                                                                        <IconButton size="small" onClick={() => setEditingUser(null)}>
                                                                                            <CancelIcon />
                                                                                        </IconButton>
                                                                                    </Box>
                                                                                </Stack>
                                                                            ) : (
                                                                                <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                                                                        <Avatar
                                                                                            src={userPictures[user.username] ?? undefined}
                                                                                            sx={{ width: 56, height: 56 }}
                                                                                        >
                                                                                            <PersonIcon />
                                                                                        </Avatar>
                                                                                        <Box sx={{ flex: 1 }}>
                                                                                            <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
                                                                                                {user.firstName || user.username} {user.lastName || ''}
                                                                                            </Typography>
                                                                                            <Typography variant="body2" color="text.secondary">
                                                                                                @{user.username}
                                                                                            </Typography>
                                                                                        </Box>
                                                                                    </Box>
                                                                                    
                                                                                    {user.email && (
                                                                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                                                                            📧 {user.email}
                                                                                        </Typography>
                                                                                    )}
                                                                                    
                                                                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                                                                                        {user.roles.filter(r => ["USER", "OPERATOR", "ADMIN"].includes(r.toUpperCase())).map((r, idx) => (
                                                                                            <Chip
                                                                                                key={idx}
                                                                                                icon={<BadgeIcon />}
                                                                                                label={r.toUpperCase() === "USER" ? "Pompier" : r}
                                                                                                size="small"
                                                                                                color={getRoleColor(r.toUpperCase())}
                                                                                                variant="outlined"
                                                                                            />
                                                                                        ))}
                                                                                        {!user.enabled && (
                                                                                            <Chip
                                                                                                label="Désactivé"
                                                                                                size="small"
                                                                                                color="default"
                                                                                            />
                                                                                        )}
                                                                                    </Box>
                                                                                    
                                                                                    {/* Only show barracks and vehicle for non-admin users */}
                                                                                    {!isUserAdmin(user) && (
                                                                                        <>
                                                                                            <Typography variant="body2" color="text.secondary">
                                                                                                <strong>Caserne:</strong> {user.barracks?.name || "Non affecté"}
                                                                                            </Typography>
                                                                                            <Typography variant="body2" color="text.secondary">
                                                                                                <strong>Véhicule:</strong> {user.vehicle?.licensePlate || "Non affecté"}
                                                                                            </Typography>
                                                                                        </>
                                                                                    )}
                                                                                    
                                                                                    {/* Only show edit button for non-admin users */}
                                                                                    {!isUserAdmin(user) && (
                                                                                        <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 'auto', pt: 2 }}>
                                                                                            <Tooltip title="Modifier le rôle, la caserne et le véhicule">
                                                                                                <IconButton size="small" color="primary" onClick={() => handleEditUser(user)}>
                                                                                                    <EditIcon />
                                                                                                </IconButton>
                                                                                            </Tooltip>
                                                                                        </Box>
                                                                                    )}
                                                                                </Box>
                                                                            )}
                                                                        </CardContent>
                                                                    </Card>
                                                                </Grid>
                                                            ))}
                                                        </Grid>
                                                    )}
                                                </AccordionDetails>
                                            </Accordion>
                                        ))}
                                    </Stack>
                                )}
                            </Box>

                            {/* Add Vehicle Modal */}
                            <CreateVehicleDialog
                                open={addVehicleOpen}
                                onClose={() => setAddVehicleOpen(false)}
                                onVehicleCreated={(vehicle) => {
                                    // Conversion explicite pour correspondre à model/database.d.ts
                                    const safeVehicle = {
                                        id: typeof vehicle.id === 'number' ? vehicle.id : Date.now(),
                                        availability: typeof vehicle.availability === 'string'
                                            ? vehicle.availability
                                            : (vehicle.availability === true ? 'available' : 'unavailable'),
                                        status: typeof vehicle.status === 'string' ? vehicle.status : 'CASERNE',
                                        licensePlate: vehicle.licensePlate ?? '',
                                        barracks: undefined,
                                        latitude: vehicle.latitude,
                                        longitude: vehicle.longitude,
                                        type: vehicle.type,
                                        crewCapacity: vehicle.placesAssis,
                                        radioName: vehicle.radioName,
                                        waterCapacity: vehicle.waterCapacity,
                                        porteeEchelle: vehicle.porteeEchelle,
                                        placesAssis: vehicle.placesAssis,
                                        height: vehicle.height,
                                        weight: vehicle.weight,
                                        estMedicalise: vehicle.estMedicalise,
                                    };
                                    setVehicles((prev) => [...prev, safeVehicle]);
                                    setAddVehicleOpen(false);
                                    showSuccess("Véhicule ajouté avec succès");
                                }}
                            />

                            {/* Add Barrack Modal */}
                            <Dialog 
                                open={addBarrackOpen} 
                                onClose={() => setAddBarrackOpen(false)} 
                                maxWidth="sm" 
                                fullWidth
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !isAddingBarrack) {
                                        e.preventDefault();
                                        handleAddBarrack();
                                    }
                                }}
                            >
                                <DialogTitle>Ajouter une caserne</DialogTitle>
                                <DialogContent>
                                    <Stack spacing={3} sx={{ mt: 2 }}>
                                        <TextField
                                            fullWidth
                                            label="Nom"
                                            value={barracksForm.name}
                                            onChange={(e) => setBarracksForm({ ...barracksForm, name: e.target.value })}
                                            placeholder="ex. Caserne Centre Lyon"
                                        />
                                        <TextField
                                            fullWidth
                                            type="number"
                                            label="Capacité de stationnement"
                                            value={barracksForm.parkingCapacity}
                                            onChange={(e) => setBarracksForm({ ...barracksForm, parkingCapacity: e.target.value })}
                                            placeholder="ex. 15"
                                        />
                                        <TextField
                                            fullWidth
                                            type="number"
                                            label="Latitude"
                                            value={barracksForm.latitude}
                                            onChange={(e) => setBarracksForm({ ...barracksForm, latitude: e.target.value })}
                                            placeholder="ex. 45.764043"
                                            inputProps={{ step: "any" }}
                                        />
                                        <TextField
                                            fullWidth
                                            type="number"
                                            label="Longitude"
                                            value={barracksForm.longitude}
                                            onChange={(e) => setBarracksForm({ ...barracksForm, longitude: e.target.value })}
                                            placeholder="ex. 4.835659"
                                            inputProps={{ step: "any" }}
                                        />
                                    </Stack>
                                </DialogContent>
                                <DialogActions>
                                    <Button onClick={() => setAddBarrackOpen(false)} disabled={isAddingBarrack}>Annuler</Button>
                                    <Button onClick={handleAddBarrack} variant="contained" color="primary" disabled={isAddingBarrack}>
                                        {isAddingBarrack ? "Ajout en cours..." : "Ajouter"}
                                    </Button>
                                </DialogActions>
                            </Dialog>

                            {/* Delete Confirmation Modal */}
                            <Dialog 
                                open={deleteModalOpen} 
                                onClose={() => setDeleteModalOpen(false)} 
                                maxWidth="xs" 
                                fullWidth
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !isDeleting) {
                                        e.preventDefault();
                                        handleConfirmDelete();
                                    }
                                }}
                            >
                                <DialogTitle>Confirmer la suppression</DialogTitle>
                                <DialogContent>
                                    <Typography>
                                        Êtes-vous sûr de vouloir supprimer <strong>{deleteTarget?.name}</strong>?
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                        Cette action est irréversible.
                                    </Typography>
                                </DialogContent>
                                <DialogActions>
                                    <Button onClick={() => setDeleteModalOpen(false)} disabled={isDeleting}>Annuler</Button>
                                    <Button onClick={handleConfirmDelete} variant="contained" color="error" disabled={isDeleting}>
                                        {isDeleting ? "Suppression..." : "Supprimer"}
                                    </Button>
                                </DialogActions>
                            </Dialog>
                        </>
                    )}
                </Stack>
            </Container>
        </Box>
    );
};

export default Admin;
