import { useState, useEffect, useCallback } from "react";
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
} from "@mui/material";
import Grid from "@mui/material/Grid";
import {
    Edit as EditIcon,
    Delete as DeleteIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    Add as AddIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";
import type { Vehicle, Barracks, Firefighter } from "@/model/database";
import {
    getAllVehicles,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    getAllBarracks,
    createBarracks,
    updateBarracks,
    deleteBarracks,
    getAllFirefighters,
    createFirefighter,
    updateFirefighter,
    deleteFirefighter,
} from "@/lib/adminApi";

const Admin = () => {
    usePageTitle("Administration");
    // Data states
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [barracks, setBarracks] = useState<Barracks[]>([]);
    const [firefighters, setFirefighters] = useState<Firefighter[]>([]);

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
    const [editingFirefighter, setEditingFirefighter] = useState<number | null>(null);

    const [editVehicleData, setEditVehicleData] = useState<Vehicle | null>(null);
    const [editBarrackData, setEditBarrackData] = useState<Barracks | null>(null);
    const [editFirefighterData, setEditFirefighterData] = useState<Firefighter | null>(null);

    // Add modal states
    const [addVehicleOpen, setAddVehicleOpen] = useState(false);
    const [addBarrackOpen, setAddBarrackOpen] = useState(false);
    const [addFirefighterOpen, setAddFirefighterOpen] = useState(false);
    const [isAddingVehicle, setIsAddingVehicle] = useState(false);
    const [isAddingBarrack, setIsAddingBarrack] = useState(false);
    const [isAddingFirefighter, setIsAddingFirefighter] = useState(false);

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

    // Form states for adding new entries
    const [vehicleForm, setVehicleForm] = useState({
        availability: "available",
        status: "CASERNE",
        licensePlate: "",
    });

    const [barracksForm, setBarracksForm] = useState({
        name: "",
        parkingCapacity: "",
        latitude: "",
        longitude: "",
    });

    const [firefighterForm, setFirefighterForm] = useState({
        name: "",
        surname: "",
        caserneId: "",
    });

    const fetchAllData = useCallback(async () => {
        setLoading(true);

        try {
            const [vehiclesData, barracksData, firefightersData] = await Promise.all([
                getAllVehicles(),
                getAllBarracks(),
                getAllFirefighters(),
            ]);

            setVehicles(vehiclesData);
            setBarracks(barracksData);
            setFirefighters(firefightersData);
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

    const handleEditFirefighter = (firefighter: Firefighter) => {
        setEditingFirefighter(firefighter.id);
        setEditFirefighterData({ ...firefighter });
    };

    const handleSaveFirefighter = async () => {
        if (editFirefighterData && editingFirefighter !== null) {
            try {
                const updated = await updateFirefighter(editingFirefighter, {
                    firstName: editFirefighterData.firstName,
                    surname: editFirefighterData.surname,
                    barracks: editFirefighterData.barracks,
                });
                setFirefighters(firefighters.map((f) => (f.id === editingFirefighter ? updated : f)));
                setEditingFirefighter(null);
                setEditFirefighterData(null);
                showSuccess("Pompier mis à jour avec succès");
            } catch (err) {
                console.error("Error updating firefighter:", err);
                showError("Erreur lors de la mise à jour du pompier");
            }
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
                    showSuccess("Vehicle deleted successfully");
                    break;
                case "barrack":
                    await deleteBarracks(deleteTarget.id);
                    setBarracks(barracks.filter((b) => b.id !== deleteTarget.id));
                    showSuccess("Barrack deleted successfully");
                    break;
                case "firefighter":
                    await deleteFirefighter(deleteTarget.id);
                    setFirefighters(firefighters.filter((f) => f.id !== deleteTarget.id));
                    showSuccess("Firefighter deleted successfully");
                    break;
            }
        } catch (err) {
            console.error("Error deleting:", err);
            showError("Error deleting");
        } finally {
            setIsDeleting(false);
            setDeleteModalOpen(false);
            setDeleteTarget(null);
        }
    };

    // Add handlers
    const handleAddVehicle = async () => {
        if (!vehicleForm.licensePlate.trim()) {
            showError("Please fill in all required fields");
            return;
        }

        if (isAddingVehicle) return;

        setIsAddingVehicle(true);
        try {
            const newVehicle = await createVehicle({
                licensePlate: vehicleForm.licensePlate,
                availability: vehicleForm.availability,
                status: vehicleForm.status,
            });
            setVehicles([...vehicles, newVehicle]);
            setVehicleForm({ availability: "available", status: "CASERNE", licensePlate: "" });
            setAddVehicleOpen(false);
            showSuccess("Véhicule ajouté avec succès");
        } catch (err) {
            console.error("Error adding vehicle:", err);
            showError("Erreur lors de l'ajout du véhicule");
        } finally {
            setIsAddingVehicle(false);
        }
    };

    const handleAddBarrack = async () => {
        if (
            !barracksForm.name.trim() ||
            !barracksForm.parkingCapacity ||
            !barracksForm.latitude ||
            !barracksForm.longitude
        ) {
            showError("Please fill in all fields");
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

    const handleAddFirefighter = async () => {
        if (!firefighterForm.name.trim() || !firefighterForm.surname.trim() || !firefighterForm.caserneId) {
            showError("Veuillez remplir tous les champs requis");
            return;
        }

        if (isAddingFirefighter) return;

        setIsAddingFirefighter(true);
        try {
            const caserneId = Number(firefighterForm.caserneId);
            const selectedBarrack = barracks.find((b) => b.id === caserneId);

            const newFirefighter = await createFirefighter({
                firstName: firefighterForm.name,
                surname: firefighterForm.surname,
                barracks: selectedBarrack || ({} as Barracks),
            });

            setFirefighters([...firefighters, newFirefighter]);
            setFirefighterForm({ name: "", surname: "", caserneId: "" });
            setAddFirefighterOpen(false);
            showSuccess("Pompier ajouté avec succès");
        } catch (err) {
            console.error("Error adding firefighter:", err);
            showError("Erreur lors de l'ajout du pompier");
        } finally {
            setIsAddingFirefighter(false);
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
                            Gérer les véhicules, casernes et pompiers du système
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
                                    {vehicles.map((vehicle) => (
                                        <Grid key={vehicle.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                            <Card elevation={3} sx={{ borderRadius: 2 }}>
                                                <CardContent>
                                                    {editingVehicle === vehicle.id ? (
                                                        <Stack spacing={2}>
                                                            <TextField
                                                                size="small"
                                                                label="Disponibilité"
                                                                value={editVehicleData?.availability || ""}
                                                                onChange={(e) =>
                                                                    setEditVehicleData({
                                                                        ...editVehicleData!,
                                                                        availability: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <TextField
                                                                size="small"
                                                                label="Statut"
                                                                value={editVehicleData?.status || ""}
                                                                onChange={(e) =>
                                                                    setEditVehicleData({
                                                                        ...editVehicleData!,
                                                                        status: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <TextField
                                                                size="small"
                                                                label="Plaque d'immatriculation"
                                                                value={editVehicleData?.licensePlate || ""}
                                                                onChange={(e) =>
                                                                    setEditVehicleData({
                                                                        ...editVehicleData!,
                                                                        licensePlate: e.target.value,
                                                                    })
                                                                }
                                                            />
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
                                                        <>
                                                            <Typography variant="subtitle2" color="text.secondary">
                                                                Plaque d'immatriculation
                                                            </Typography>
                                                            <Typography variant="h6" gutterBottom>
                                                                {vehicle.licensePlate}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary">
                                                                <strong>Disponibilité:</strong> {vehicle.availability}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                                                <strong>Statut:</strong> {vehicle.status}
                                                            </Typography>
                                                            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 2 }}>
                                                                <IconButton size="small" color="primary" onClick={() => handleEditVehicle(vehicle)}>
                                                                    <EditIcon />
                                                                </IconButton>
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => openDeleteModal("vehicle", vehicle.id, vehicle.licensePlate)}
                                                                >
                                                                    <DeleteIcon />
                                                                </IconButton>
                                                            </Box>
                                                        </>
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
                                                <CardContent>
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
                                                        <>
                                                            <Typography variant="h6" gutterBottom>
                                                                {barrack.name}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary">
                                                                <strong>Capacité:</strong> {barrack.parkingCapacity}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary">
                                                                <strong>Latitude:</strong> {barrack.latitude}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                                                <strong>Longitude:</strong> {barrack.longitude}
                                                            </Typography>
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
                                                        </>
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

                            {/* Firefighters Grid */}
                            <Box>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                    <Typography variant="h5" fontWeight={600} color="primary">
                                        Pompiers
                                    </Typography>
                                </Box>
                                <Grid container spacing={2}>
                                    {firefighters.map((firefighter) => (
                                        <Grid key={firefighter.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                            <Card elevation={3} sx={{ borderRadius: 2 }}>
                                                <CardContent>
                                                    {editingFirefighter === firefighter.id ? (
                                                        <Stack spacing={2}>
                                                            <TextField
                                                                size="small"
                                                                label="Prénom"
                                                                value={editFirefighterData?.firstName || ""}
                                                                onChange={(e) =>
                                                                    setEditFirefighterData({
                                                                        ...editFirefighterData!,
                                                                        firstName: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <TextField
                                                                size="small"
                                                                label="Nom"
                                                                value={editFirefighterData?.surname || ""}
                                                                onChange={(e) =>
                                                                    setEditFirefighterData({
                                                                        ...editFirefighterData!,
                                                                        surname: e.target.value,
                                                                    })
                                                                }
                                                            />
                                                            <TextField
                                                                size="small"
                                                                label="ID Caserne"
                                                                value={editFirefighterData?.barracks?.id || ""}
                                                                onChange={(e) => {
                                                                    const barracksId = Number(e.target.value);
                                                                    setEditFirefighterData({
                                                                        ...editFirefighterData!,
                                                                        barracks: {
                                                                            ...editFirefighterData!.barracks,
                                                                            id: barracksId,
                                                                        },
                                                                    });
                                                                }}
                                                            />
                                                            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
                                                                <IconButton size="small" color="primary" onClick={handleSaveFirefighter}>
                                                                    <SaveIcon />
                                                                </IconButton>
                                                                <IconButton size="small" onClick={() => setEditingFirefighter(null)}>
                                                                    <CancelIcon />
                                                                </IconButton>
                                                            </Box>
                                                        </Stack>
                                                    ) : (
                                                        <>
                                                            <Typography variant="h6" gutterBottom>
                                                                {firefighter.firstName} {firefighter.surname}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                                                <strong>Caserne:</strong> {firefighter.barracks?.name || "N/A"}
                                                            </Typography>
                                                            <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end", mt: 2 }}>
                                                                <IconButton size="small" color="primary" onClick={() => handleEditFirefighter(firefighter)}>
                                                                    <EditIcon />
                                                                </IconButton>
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() =>
                                                                        openDeleteModal(
                                                                            "firefighter",
                                                                            firefighter.id,
                                                                            `${firefighter.firstName} ${firefighter.surname}`
                                                                        )
                                                                    }
                                                                >
                                                                    <DeleteIcon />
                                                                </IconButton>
                                                            </Box>
                                                        </>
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
                                            onClick={() => setAddFirefighterOpen(true)}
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
                                                    Ajouter un pompier
                                                </Typography>
                                            </CardContent>
                                        </Card>
                                    </Grid>
                                </Grid>
                            </Box>

                            {/* Add Vehicle Modal */}
                            <Dialog 
                                open={addVehicleOpen} 
                                onClose={() => setAddVehicleOpen(false)} 
                                maxWidth="sm" 
                                fullWidth
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !isAddingVehicle) {
                                        e.preventDefault();
                                        handleAddVehicle();
                                    }
                                }}
                            >
                                <DialogTitle>Ajouter un véhicule</DialogTitle>
                                <DialogContent>
                                    <Stack spacing={3} sx={{ mt: 2 }}>
                                        <TextField
                                            fullWidth
                                            label="Plaque d'immatriculation"
                                            value={vehicleForm.licensePlate}
                                            onChange={(e) => setVehicleForm({ ...vehicleForm, licensePlate: e.target.value })}
                                            placeholder="e.g. ABC-123"
                                            required
                                        />
                                        <FormControl fullWidth>
                                            <InputLabel>Disponibilité</InputLabel>
                                            <Select
                                                value={vehicleForm.availability}
                                                onChange={(e) =>
                                                    setVehicleForm({ ...vehicleForm, availability: e.target.value as string })
                                                }
                                                label="Disponibilité"
                                            >
                                                <MenuItem value="available">Disponible</MenuItem>
                                                <MenuItem value="unavailable">Indisponible</MenuItem>
                                            </Select>
                                        </FormControl>
                                        <FormControl fullWidth>
                                            <InputLabel>Statut</InputLabel>
                                            <Select
                                                value={vehicleForm.status}
                                                onChange={(e) => setVehicleForm({ ...vehicleForm, status: e.target.value as string })}
                                                label="Statut"
                                            >
                                                <MenuItem value="CASERNE">À la caserne</MenuItem>
                                                <MenuItem value="EN_ROUTE">En route</MenuItem>
                                                <MenuItem value="SUR_SITE">Sur site</MenuItem>
                                                <MenuItem value="MAINTENANCE">Maintenance</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Stack>
                                </DialogContent>
                                <DialogActions>
                                    <Button onClick={() => setAddVehicleOpen(false)} disabled={isAddingVehicle}>Annuler</Button>
                                    <Button onClick={handleAddVehicle} variant="contained" color="primary" disabled={isAddingVehicle}>
                                        {isAddingVehicle ? "Ajout en cours..." : "Ajouter"}
                                    </Button>
                                </DialogActions>
                            </Dialog>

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
                                            placeholder="e.g. 15"
                                        />
                                        <TextField
                                            fullWidth
                                            type="number"
                                            label="Latitude"
                                            value={barracksForm.latitude}
                                            onChange={(e) => setBarracksForm({ ...barracksForm, latitude: e.target.value })}
                                            placeholder="e.g., 45.764043"
                                            inputProps={{ step: "any" }}
                                        />
                                        <TextField
                                            fullWidth
                                            type="number"
                                            label="Longitude"
                                            value={barracksForm.longitude}
                                            onChange={(e) => setBarracksForm({ ...barracksForm, longitude: e.target.value })}
                                            placeholder="e.g., 4.835659"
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

                            {/* Add Firefighter Modal */}
                            <Dialog 
                                open={addFirefighterOpen} 
                                onClose={() => setAddFirefighterOpen(false)} 
                                maxWidth="sm" 
                                fullWidth
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !isAddingFirefighter) {
                                        e.preventDefault();
                                        handleAddFirefighter();
                                    }
                                }}
                            >
                                <DialogTitle>Ajouter un pompier</DialogTitle>
                                <DialogContent>
                                    <Stack spacing={3} sx={{ mt: 2 }}>
                                        <TextField
                                            fullWidth
                                            label="Prénom"
                                            value={firefighterForm.name}
                                            onChange={(e) => setFirefighterForm({ ...firefighterForm, name: e.target.value })}
                                            placeholder="ex. Jean"
                                            required
                                        />
                                        <TextField
                                            fullWidth
                                            label="Nom"
                                            value={firefighterForm.surname}
                                            onChange={(e) => setFirefighterForm({ ...firefighterForm, surname: e.target.value })}
                                            placeholder="ex. Dupont"
                                            required
                                        />
                                        <FormControl fullWidth required>
                                            <InputLabel>Caserne</InputLabel>
                                            <Select
                                                value={firefighterForm.caserneId}
                                                onChange={(e) =>
                                                    setFirefighterForm({ ...firefighterForm, caserneId: e.target.value as string })
                                                }
                                                label="Caserne"
                                            >
                                                {barracks.map((barrack) => (
                                                    <MenuItem key={barrack.id} value={barrack.id}>
                                                        {barrack.name}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                    </Stack>
                                </DialogContent>
                                <DialogActions>
                                    <Button onClick={() => setAddFirefighterOpen(false)} disabled={isAddingFirefighter}>Annuler</Button>
                                    <Button onClick={handleAddFirefighter} variant="contained" color="primary" disabled={isAddingFirefighter}>
                                        {isAddingFirefighter ? "Ajout en cours..." : "Ajouter"}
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
