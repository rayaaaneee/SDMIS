import { useState, useEffect } from "react";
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
    Grid,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";
import {
    Edit as EditIcon,
    Delete as DeleteIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    Add as AddIcon,
} from "@mui/icons-material";
import type { Vehicle, Barrack, Firefighter } from "@/model/database";

const Admin = () => {
    // Mock data - Replace with actual API calls
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [barracks, setBarracks] = useState<Barrack[]>([]);
    const [firefighters, setFirefighters] = useState<Firefighter[]>([]);

    // Edit states
    const [editingVehicle, setEditingVehicle] = useState<number | null>(null);
    const [editingBarrack, setEditingBarrack] = useState<number | null>(null);
    const [editingFirefighter, setEditingFirefighter] = useState<number | null>(null);

    const [editVehicleData, setEditVehicleData] = useState<Vehicle | null>(null);
    const [editBarrackData, setEditBarrackData] = useState<Barrack | null>(null);
    const [editFirefighterData, setEditFirefighterData] = useState<Firefighter | null>(null);

    // Add modal states
    const [addVehicleOpen, setAddVehicleOpen] = useState(false);
    const [addBarrackOpen, setAddBarrackOpen] = useState(false);
    const [addFirefighterOpen, setAddFirefighterOpen] = useState(false);

    // Delete modal states
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<{ type: 'vehicle' | 'barrack' | 'firefighter'; id: number; name: string } | null>(null);

    // Form states for adding new entries
    const [vehicleForm, setVehicleForm] = useState({
        disponibilite: '',
        statut: '',
        type: '',
    });

    const [barracksForm, setBarracksForm] = useState({
        nom: '',
        capacite_parking: '',
        latitude: '',
        longitude: '',
    });

    const [firefighterForm, setFirefighterForm] = useState({
        name: '',
        surname: '',
        barrack: '',
    });

    // Fetch data on component mount
    useEffect(() => {
        // TODO: Replace with actual API calls
        // Mock data for demonstration
        setVehicles([
            { id: 1, disponibilite: 'disponible', statut: 'actif', type: 'camion' },
            { id: 2, disponibilite: 'en maintenance', statut: 'inactif', type: 'ambulance' },
        ]);
        setBarracks([
            { id: 1, nom: 'Caserne Centre', capacite_parking: 15, latitude: 45.764043, longitude: 4.835659 },
            { id: 2, nom: 'Caserne Nord', capacite_parking: 20, latitude: 45.780043, longitude: 4.850659 },
        ]);
        setFirefighters([
            { id: 1, name: 'Jean', surname: 'Dupont', barrack: 'Caserne Centre' },
            { id: 2, name: 'Marie', surname: 'Martin', barrack: 'Caserne Nord' },
        ]);
    }, []);

    // Edit handlers
    const handleEditVehicle = (vehicle: Vehicle) => {
        setEditingVehicle(vehicle.id);
        setEditVehicleData({ ...vehicle });
    };

    const handleSaveVehicle = () => {
        if (editVehicleData && editingVehicle) {
            setVehicles(vehicles.map(v => v.id === editingVehicle ? editVehicleData : v));
            // TODO: API call to save changes
            console.log('Saving vehicle:', editVehicleData);
            setEditingVehicle(null);
            setEditVehicleData(null);
        }
    };

    const handleEditBarrack = (barrack: Barrack) => {
        setEditingBarrack(barrack.id);
        setEditBarrackData({ ...barrack });
    };

    const handleSaveBarrack = () => {
        if (editBarrackData && editingBarrack) {
            setBarracks(barracks.map(b => b.id === editingBarrack ? editBarrackData : b));
            // TODO: API call to save changes
            console.log('Saving barrack:', editBarrackData);
            setEditingBarrack(null);
            setEditBarrackData(null);
        }
    };

    const handleEditFirefighter = (firefighter: Firefighter) => {
        setEditingFirefighter(firefighter.id);
        setEditFirefighterData({ ...firefighter });
    };

    const handleSaveFirefighter = () => {
        if (editFirefighterData && editingFirefighter) {
            setFirefighters(firefighters.map(f => f.id === editingFirefighter ? editFirefighterData : f));
            // TODO: API call to save changes
            console.log('Saving firefighter:', editFirefighterData);
            setEditingFirefighter(null);
            setEditFirefighterData(null);
        }
    };

    // Delete handlers
    const openDeleteModal = (type: 'vehicle' | 'barrack' | 'firefighter', id: number, name: string) => {
        setDeleteTarget({ type, id, name });
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;

        switch (deleteTarget.type) {
            case 'vehicle':
                setVehicles(vehicles.filter(v => v.id !== deleteTarget.id));
                console.log('Deleting vehicle:', deleteTarget.id);
                break;
            case 'barrack':
                setBarracks(barracks.filter(b => b.id !== deleteTarget.id));
                console.log('Deleting barrack:', deleteTarget.id);
                break;
            case 'firefighter':
                setFirefighters(firefighters.filter(f => f.id !== deleteTarget.id));
                console.log('Deleting firefighter:', deleteTarget.id);
                break;
        }

        setDeleteModalOpen(false);
        setDeleteTarget(null);
    };

    // Add handlers
    const handleAddVehicle = () => {
        const newVehicle: Vehicle = {
            id: Math.max(...vehicles.map(v => v.id), 0) + 1,
            ...vehicleForm,
        };
        setVehicles([...vehicles, newVehicle]);
        console.log('Adding vehicle:', newVehicle);
        setVehicleForm({ disponibilite: '', statut: '', type: '' });
        setAddVehicleOpen(false);
    };

    const handleAddBarrack = () => {
        const newBarrack: Barrack = {
            id: Math.max(...barracks.map(b => b.id), 0) + 1,
            nom: barracksForm.nom,
            capacite_parking: Number(barracksForm.capacite_parking),
            latitude: Number(barracksForm.latitude),
            longitude: Number(barracksForm.longitude),
        };
        setBarracks([...barracks, newBarrack]);
        console.log('Adding barrack:', newBarrack);
        setBarracksForm({ nom: '', capacite_parking: '', latitude: '', longitude: '' });
        setAddBarrackOpen(false);
    };

    const handleAddFirefighter = () => {
        const newFirefighter: Firefighter = {
            id: Math.max(...firefighters.map(f => f.id), 0) + 1,
            ...firefighterForm,
        };
        setFirefighters([...firefighters, newFirefighter]);
        console.log('Adding firefighter:', newFirefighter);
        setFirefighterForm({ name: '', surname: '', barrack: '' });
        setAddFirefighterOpen(false);
    };

    return (
        <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', py: 4 }}>
            <Container maxWidth="xl">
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
                            Administration
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Gérez les véhicules, casernes et pompiers du système
                        </Typography>
                    </Box>

                    {/* Vehicles Grid */}
                    <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h5" fontWeight={600} color="primary">
                                Véhicules
                            </Typography>
                        </Box>
                        <Grid container spacing={2}>
                            {vehicles.map((vehicle) => (
                                <Grid item xs={12} sm={6} md={4} key={vehicle.id}>
                                    <Card elevation={3} sx={{ borderRadius: 2 }}>
                                        <CardContent>
                                            {editingVehicle === vehicle.id ? (
                                                <Stack spacing={2}>
                                                    <TextField
                                                        size="small"
                                                        label="Disponibilité"
                                                        value={editVehicleData?.disponibilite || ''}
                                                        onChange={(e) => setEditVehicleData({ ...editVehicleData!, disponibilite: e.target.value })}
                                                    />
                                                    <TextField
                                                        size="small"
                                                        label="Statut"
                                                        value={editVehicleData?.statut || ''}
                                                        onChange={(e) => setEditVehicleData({ ...editVehicleData!, statut: e.target.value })}
                                                    />
                                                    <TextField
                                                        size="small"
                                                        label="Type"
                                                        value={editVehicleData?.type || ''}
                                                        onChange={(e) => setEditVehicleData({ ...editVehicleData!, type: e.target.value })}
                                                    />
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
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
                                                        Type
                                                    </Typography>
                                                    <Typography variant="h6" gutterBottom>
                                                        {vehicle.type}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        <strong>Disponibilité:</strong> {vehicle.disponibilite}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                                        <strong>Statut:</strong> {vehicle.statut}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 2 }}>
                                                        <IconButton size="small" color="primary" onClick={() => handleEditVehicle(vehicle)}>
                                                            <EditIcon />
                                                        </IconButton>
                                                        <IconButton size="small" color="error" onClick={() => openDeleteModal('vehicle', vehicle.id, vehicle.type)}>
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
                            <Grid item xs={12} sm={6} md={4}>
                                <Card 
                                    elevation={3} 
                                    sx={{ 
                                        borderRadius: 2, 
                                        border: '2px dashed',
                                        borderColor: 'primary.main',
                                        bgcolor: 'transparent',
                                        cursor: 'pointer',
                                        '&:hover': {
                                            bgcolor: 'action.hover',
                                        }
                                    }}
                                    onClick={() => setAddVehicleOpen(true)}
                                >
                                    <CardContent sx={{ 
                                        display: 'flex', 
                                        flexDirection: 'column',
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        minHeight: 180,
                                    }}>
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
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h5" fontWeight={600} color="primary">
                                Casernes
                            </Typography>
                        </Box>
                        <Grid container spacing={2}>
                            {barracks.map((barrack) => (
                                <Grid item xs={12} sm={6} md={4} key={barrack.id}>
                                    <Card elevation={3} sx={{ borderRadius: 2 }}>
                                        <CardContent>
                                            {editingBarrack === barrack.id ? (
                                                <Stack spacing={2}>
                                                    <TextField
                                                        size="small"
                                                        label="Nom"
                                                        value={editBarrackData?.nom || ''}
                                                        onChange={(e) => setEditBarrackData({ ...editBarrackData!, nom: e.target.value })}
                                                    />
                                                    <TextField
                                                        size="small"
                                                        type="number"
                                                        label="Capacité"
                                                        value={editBarrackData?.capacite_parking || ''}
                                                        onChange={(e) => setEditBarrackData({ ...editBarrackData!, capacite_parking: Number(e.target.value) })}
                                                    />
                                                    <TextField
                                                        size="small"
                                                        type="number"
                                                        label="Latitude"
                                                        value={editBarrackData?.latitude || ''}
                                                        onChange={(e) => setEditBarrackData({ ...editBarrackData!, latitude: Number(e.target.value) })}
                                                        inputProps={{ step: "any" }}
                                                    />
                                                    <TextField
                                                        size="small"
                                                        type="number"
                                                        label="Longitude"
                                                        value={editBarrackData?.longitude || ''}
                                                        onChange={(e) => setEditBarrackData({ ...editBarrackData!, longitude: Number(e.target.value) })}
                                                        inputProps={{ step: "any" }}
                                                    />
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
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
                                                        {barrack.nom}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        <strong>Capacité:</strong> {barrack.capacite_parking}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        <strong>Latitude:</strong> {barrack.latitude}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                                        <strong>Longitude:</strong> {barrack.longitude}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 2 }}>
                                                        <IconButton size="small" color="primary" onClick={() => handleEditBarrack(barrack)}>
                                                            <EditIcon />
                                                        </IconButton>
                                                        <IconButton size="small" color="error" onClick={() => openDeleteModal('barrack', barrack.id, barrack.nom)}>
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
                            <Grid item xs={12} sm={6} md={4}>
                                <Card 
                                    elevation={3} 
                                    sx={{ 
                                        borderRadius: 2, 
                                        border: '2px dashed',
                                        borderColor: 'primary.main',
                                        bgcolor: 'transparent',
                                        cursor: 'pointer',
                                        '&:hover': {
                                            bgcolor: 'action.hover',
                                        }
                                    }}
                                    onClick={() => setAddBarrackOpen(true)}
                                >
                                    <CardContent sx={{ 
                                        display: 'flex', 
                                        flexDirection: 'column',
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        minHeight: 180,
                                    }}>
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
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h5" fontWeight={600} color="primary">
                                Pompiers
                            </Typography>
                        </Box>
                        <Grid container spacing={2}>
                            {firefighters.map((firefighter) => (
                                <Grid item xs={12} sm={6} md={4} key={firefighter.id}>
                                    <Card elevation={3} sx={{ borderRadius: 2 }}>
                                        <CardContent>
                                            {editingFirefighter === firefighter.id ? (
                                                <Stack spacing={2}>
                                                    <TextField
                                                        size="small"
                                                        label="Prénom"
                                                        value={editFirefighterData?.name || ''}
                                                        onChange={(e) => setEditFirefighterData({ ...editFirefighterData!, name: e.target.value })}
                                                    />
                                                    <TextField
                                                        size="small"
                                                        label="Nom"
                                                        value={editFirefighterData?.surname || ''}
                                                        onChange={(e) => setEditFirefighterData({ ...editFirefighterData!, surname: e.target.value })}
                                                    />
                                                    <TextField
                                                        size="small"
                                                        label="Caserne"
                                                        value={editFirefighterData?.barrack || ''}
                                                        onChange={(e) => setEditFirefighterData({ ...editFirefighterData!, barrack: e.target.value })}
                                                    />
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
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
                                                        {firefighter.name} {firefighter.surname}
                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                                        <strong>Caserne:</strong> {firefighter.barrack}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 2 }}>
                                                        <IconButton size="small" color="primary" onClick={() => handleEditFirefighter(firefighter)}>
                                                            <EditIcon />
                                                        </IconButton>
                                                        <IconButton size="small" color="error" onClick={() => openDeleteModal('firefighter', firefighter.id, `${firefighter.name} ${firefighter.surname}`)}>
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
                            <Grid item xs={12} sm={6} md={4}>
                                <Card 
                                    elevation={3} 
                                    sx={{ 
                                        borderRadius: 2, 
                                        border: '2px dashed',
                                        borderColor: 'primary.main',
                                        bgcolor: 'transparent',
                                        cursor: 'pointer',
                                        '&:hover': {
                                            bgcolor: 'action.hover',
                                        }
                                    }}
                                    onClick={() => setAddFirefighterOpen(true)}
                                >
                                    <CardContent sx={{ 
                                        display: 'flex', 
                                        flexDirection: 'column',
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        minHeight: 180,
                                    }}>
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
                    <Dialog open={addVehicleOpen} onClose={() => setAddVehicleOpen(false)} maxWidth="sm" fullWidth>
                        <DialogTitle>Ajouter un Véhicule</DialogTitle>
                        <DialogContent>
                            <Stack spacing={3} sx={{ mt: 2 }}>
                                <TextField
                                    fullWidth
                                    label="Disponibilité"
                                    value={vehicleForm.disponibilite}
                                    onChange={(e) => setVehicleForm({ ...vehicleForm, disponibilite: e.target.value })}
                                    placeholder="ex: disponible, en maintenance"
                                />
                                <TextField
                                    fullWidth
                                    label="Statut"
                                    value={vehicleForm.statut}
                                    onChange={(e) => setVehicleForm({ ...vehicleForm, statut: e.target.value })}
                                    placeholder="ex: actif, inactif"
                                />
                                <TextField
                                    fullWidth
                                    label="Type"
                                    value={vehicleForm.type}
                                    onChange={(e) => setVehicleForm({ ...vehicleForm, type: e.target.value })}
                                    placeholder="ex: camion, ambulance"
                                />
                            </Stack>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setAddVehicleOpen(false)}>Annuler</Button>
                            <Button onClick={handleAddVehicle} variant="contained" color="primary">
                                Ajouter
                            </Button>
                        </DialogActions>
                    </Dialog>

                    {/* Add Barrack Modal */}
                    <Dialog open={addBarrackOpen} onClose={() => setAddBarrackOpen(false)} maxWidth="sm" fullWidth>
                        <DialogTitle>Ajouter une Caserne</DialogTitle>
                        <DialogContent>
                            <Stack spacing={3} sx={{ mt: 2 }}>
                                <TextField
                                    fullWidth
                                    label="Nom"
                                    value={barracksForm.nom}
                                    onChange={(e) => setBarracksForm({ ...barracksForm, nom: e.target.value })}
                                    placeholder="ex: Caserne Lyon Centre"
                                />
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Capacité Parking"
                                    value={barracksForm.capacite_parking}
                                    onChange={(e) => setBarracksForm({ ...barracksForm, capacite_parking: e.target.value })}
                                    placeholder="ex: 15"
                                />
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Latitude"
                                    value={barracksForm.latitude}
                                    onChange={(e) => setBarracksForm({ ...barracksForm, latitude: e.target.value })}
                                    placeholder="ex: 45.764043"
                                    inputProps={{ step: "any" }}
                                />
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Longitude"
                                    value={barracksForm.longitude}
                                    onChange={(e) => setBarracksForm({ ...barracksForm, longitude: e.target.value })}
                                    placeholder="ex: 4.835659"
                                    inputProps={{ step: "any" }}
                                />
                            </Stack>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setAddBarrackOpen(false)}>Annuler</Button>
                            <Button onClick={handleAddBarrack} variant="contained" color="primary">
                                Ajouter
                            </Button>
                        </DialogActions>
                    </Dialog>

                    {/* Add Firefighter Modal */}
                    <Dialog open={addFirefighterOpen} onClose={() => setAddFirefighterOpen(false)} maxWidth="sm" fullWidth>
                        <DialogTitle>Ajouter un Pompier</DialogTitle>
                        <DialogContent>
                            <Stack spacing={3} sx={{ mt: 2 }}>
                                <TextField
                                    fullWidth
                                    label="Prénom"
                                    value={firefighterForm.name}
                                    onChange={(e) => setFirefighterForm({ ...firefighterForm, name: e.target.value })}
                                    placeholder="ex: Jean"
                                />
                                <TextField
                                    fullWidth
                                    label="Nom"
                                    value={firefighterForm.surname}
                                    onChange={(e) => setFirefighterForm({ ...firefighterForm, surname: e.target.value })}
                                    placeholder="ex: Dupont"
                                />
                                <TextField
                                    fullWidth
                                    label="Caserne"
                                    value={firefighterForm.barrack}
                                    onChange={(e) => setFirefighterForm({ ...firefighterForm, barrack: e.target.value })}
                                    placeholder="ex: Caserne Lyon Centre"
                                />
                            </Stack>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setAddFirefighterOpen(false)}>Annuler</Button>
                            <Button onClick={handleAddFirefighter} variant="contained" color="primary">
                                Ajouter
                            </Button>
                        </DialogActions>
                    </Dialog>

                    {/* Delete Confirmation Modal */}
                    <Dialog open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} maxWidth="xs" fullWidth>
                        <DialogTitle>Confirmer la suppression</DialogTitle>
                        <DialogContent>
                            <Typography>
                                Êtes-vous sûr de vouloir supprimer <strong>{deleteTarget?.name}</strong> ?
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                Cette action est irréversible.
                            </Typography>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setDeleteModalOpen(false)}>Annuler</Button>
                            <Button onClick={handleConfirmDelete} variant="contained" color="error">
                                Supprimer
                            </Button>
                        </DialogActions>
                    </Dialog>
                </Stack>
            </Container>
        </Box>
    );
};

export default Admin;
