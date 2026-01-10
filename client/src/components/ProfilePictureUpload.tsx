import { useState, useCallback } from "react";
import Cropper, { type Area } from "react-easy-crop";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Box,
    Slider,
    Typography,
    Avatar,
    IconButton,
    CircularProgress,
    Badge,
    Tooltip,
    Paper,
} from "@mui/material";
import {
    Close as CloseIcon,
    Person as PersonIcon,
    CameraAlt as CameraAltIcon,
    ZoomIn as ZoomInIcon,
    ZoomOut as ZoomOutIcon,
} from "@mui/icons-material";

interface ProfilePictureUploadProps {
    currentImageUrl?: string;
    onImageChange: (croppedImage: Blob) => Promise<void>;
}

const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener("load", () => resolve(image));
        image.addEventListener("error", (error) => reject(error));
        image.src = url;
    });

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

    // Set canvas size to the cropped area
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    // Draw the cropped image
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

    // Convert canvas to blob
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) {
                resolve(blob);
            } else {
                reject(new Error("Canvas is empty"));
            }
        }, "image/jpeg");
    });
}

export const ProfilePictureUpload = ({
    currentImageUrl,
    onImageChange,
}: ProfilePictureUploadProps) => {
    const [open, setOpen] = useState(false);
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
    const [uploading, setUploading] = useState(false);

    const onCropComplete = useCallback(
        (croppedArea: Area, croppedAreaPixels: Area) => {
            setCroppedAreaPixels(croppedAreaPixels);
        },
        []
    );

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.addEventListener("load", () => {
                setImageSrc(reader.result as string);
                setOpen(true);
            });
            reader.readAsDataURL(file);
        }
        // Reset input value to allow selecting the same file again
        e.target.value = "";
    };

    const handleClose = () => {
        setOpen(false);
        setImageSrc(null);
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setCroppedAreaPixels(null);
    };

    const handleSave = async () => {
        if (!imageSrc || !croppedAreaPixels) return;

        try {
            setUploading(true);
            const croppedImage = await getCroppedImg(imageSrc, croppedAreaPixels);
            await onImageChange(croppedImage);
            handleClose();
        } catch (error) {
            console.error("Error processing image:", error);
        } finally {
            setUploading(false);
        }
    };

    return (
        <>
            <Box sx={{ position: "relative", display: "inline-block" }}>
                <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    badgeContent={
                        <label htmlFor="profile-picture-upload">
                            <Tooltip title="Changer la photo" arrow placement="right">
                                <IconButton
                                    component="span"
                                    size="small"
                                    sx={{
                                        bgcolor: "primary.main",
                                        color: "white",
                                        width: 40,
                                        height: 40,
                                        border: "3px solid",
                                        borderColor: "background.paper",
                                        boxShadow: 2,
                                        "&:hover": {
                                            bgcolor: "primary.dark",
                                            transform: "scale(1.1)",
                                        },
                                        transition: "all 0.2s",
                                    }}
                                >
                                    <CameraAltIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </label>
                    }
                >
                    <Avatar
                        src={currentImageUrl}
                        sx={{
                            width: 140,
                            height: 140,
                            bgcolor: (theme) =>
                                `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                            boxShadow: 3,
                            border: "4px solid",
                            borderColor: "background.paper",
                            fontSize: "4rem",
                        }}
                    >
                        {!currentImageUrl && <PersonIcon sx={{ fontSize: 70, color: "white" }} />}
                    </Avatar>
                </Badge>
                <input
                    accept="image/*"
                    style={{ display: "none" }}
                    id="profile-picture-upload"
                    type="file"
                    onChange={handleFileChange}
                />
            </Box>

            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        boxShadow: 24,
                    },
                }}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && !uploading) {
                        e.preventDefault();
                        handleSave();
                    }
                }}
            >
                <DialogTitle
                    sx={{
                        background: (theme) =>
                            `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                        color: "white",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        pb: 2,
                    }}
                >
                    <Box display="flex" alignItems="center" gap={1}>
                        <CameraAltIcon />
                        <Typography variant="h6" fontWeight={600}>
                            Recadrer la photo de profil
                        </Typography>
                    </Box>
                    <IconButton onClick={handleClose} size="small" sx={{ color: "white" }}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 3, mt: 2 }}>
                    <Paper
                        elevation={3}
                        sx={{
                            position: "relative",
                            width: "100%",
                            height: 450,
                            backgroundColor: "#1a1a1a",
                            borderRadius: 2,
                            overflow: "hidden",
                        }}
                    >
                        {imageSrc && (
                            <Cropper
                                image={imageSrc}
                                crop={crop}
                                zoom={zoom}
                                aspect={1}
                                cropShape="round"
                                showGrid={false}
                                onCropChange={setCrop}
                                onCropComplete={onCropComplete}
                                onZoomChange={setZoom}
                            />
                        )}
                    </Paper>
                    <Box sx={{ mt: 3, px: 1 }}>
                        <Box display="flex" alignItems="center" gap={2} mb={1}>
                            <ZoomOutIcon color="action" />
                            <Box sx={{ flexGrow: 1 }}>
                                <Typography variant="caption" color="text.secondary" gutterBottom>
                                    Ajuster le zoom
                                </Typography>
                                <Slider
                                    value={zoom}
                                    min={1}
                                    max={3}
                                    step={0.1}
                                    aria-labelledby="Zoom"
                                    onChange={(_, zoom) => setZoom(zoom as number)}
                                    sx={{
                                        "& .MuiSlider-thumb": {
                                            width: 20,
                                            height: 20,
                                        },
                                    }}
                                />
                            </Box>
                            <ZoomInIcon color="action" />
                        </Box>
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                            💡 Glissez pour repositionner • Pincez ou utilisez le curseur pour zoomer
                        </Typography>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3, pt: 0, gap: 1 }}>
                    <Button
                        onClick={handleClose}
                        disabled={uploading}
                        variant="outlined"
                        size="large"
                        sx={{ minWidth: 120 }}
                    >
                        Annuler
                    </Button>
                    <Button
                        onClick={handleSave}
                        variant="contained"
                        disabled={uploading}
                        size="large"
                        startIcon={uploading ? <CircularProgress size={20} color="inherit" /> : <CameraAltIcon />}
                        sx={{ minWidth: 120 }}
                    >
                        {uploading ? "Téléchargement..." : "Enregistrer"}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};
