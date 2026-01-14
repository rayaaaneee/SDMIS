import { type FC } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useNotifications, type Notification } from "@/hooks/use-notifications";
import {
    Box,
    Container,
    Typography,
    Card,
    CardContent,
    Stack,
    useTheme,
    Chip,
    IconButton,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Badge,
    Divider,
    Tabs,
    Tab,
    Tooltip,
    CircularProgress,
} from "@mui/material";
import {
    Notifications as NotificationsIcon,
    Warning as WarningIcon,
    Info as InfoIcon,
    CheckCircle as SuccessIcon,
    Delete as DeleteIcon,
    MarkEmailRead as MarkReadIcon,
    History as HistoryIcon,
    Wifi as WifiIcon,
    WifiOff as WifiOffIcon,
    Refresh as RefreshIcon,
} from "@mui/icons-material";
import { usePageTitle } from "@/hooks/use-page-title";

const Notifications: FC = () => {
    usePageTitle("Notifications");
    const theme = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const { 
        notifications, 
        historyNotifications,
        unreadCount, 
        isLoading,
        isConnected,
        markAsRead, 
        markAllAsRead, 
        deleteNotification,
        refreshNotifications 
    } = useNotifications();
    
    // Determine tab value based on URL (derived state, no useState needed)
    const isHistoryRoute = location.pathname === "/notifications/history";
    const tabValue = isHistoryRoute ? 1 : 0;

    const displayedNotifications = tabValue === 0 ? notifications : historyNotifications;

    const getNotificationIcon = (type: Notification["type"]) => {
        switch (type) {
            case "warning":
                return <WarningIcon sx={{ color: theme.palette.warning.main }} />;
            case "error":
                return <WarningIcon sx={{ color: theme.palette.error.main }} />;
            case "success":
                return <SuccessIcon sx={{ color: theme.palette.success.main }} />;
            default:
                return <InfoIcon sx={{ color: theme.palette.info.main }} />;
        }
    };

    const getNotificationColor = (type: Notification["type"]) => {
        switch (type) {
            case "warning":
                return theme.palette.warning.light;
            case "error":
                return theme.palette.error.light;
            case "success":
                return theme.palette.success.light;
            default:
                return theme.palette.info.light;
        }
    };


    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Page Header */}
            <Stack spacing={{ xs: 2, sm: 3 }} sx={{ mb: { xs: 3, sm: 4 } }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, sm: 2 }, flexWrap: "wrap", justifyContent: "space-between" }}>
                    <Badge badgeContent={unreadCount} color="error">
                        <NotificationsIcon
                            sx={{
                                fontSize: 40,
                                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                color: "white",
                                p: 1,
                                borderRadius: 2,
                            }}
                        />
                    </Badge>
                    <Box sx={{ flexGrow: 1 }}>
                        <Typography
                            variant="h3"
                            sx={{
                                fontWeight: 700,
                                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                backgroundClip: "text",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Notifications
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            Restez informé des alertes et messages du système
                        </Typography>
                    </Box>
                    {unreadCount > 0 && (
                        <IconButton
                            onClick={markAllAsRead}
                            color="primary"
                            sx={{ height: 40 }}
                        >
                            <MarkReadIcon />
                        </IconButton>
                    )}
                    <Tooltip title="Rafraîchir">
                        <IconButton
                            onClick={refreshNotifications}
                            color="primary"
                            sx={{ height: 40 }}
                            disabled={isLoading}
                        >
                            {isLoading ? <CircularProgress size={24} /> : <RefreshIcon />}
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={isConnected ? "Temps réel actif" : "Temps réel déconnecté"}>
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                            {isConnected ? (
                                <WifiIcon sx={{ color: "success.main" }} />
                            ) : (
                                <WifiOffIcon sx={{ color: "text.disabled" }} />
                            )}
                        </Box>
                    </Tooltip>
                </Box>

                {/* Tabs for Current / History */}
                <Card elevation={3}>
                    <Tabs
                        value={tabValue}
                        onChange={(_, newValue) => {
                            navigate(newValue === 0 ? "/notifications" : "/notifications/history");
                        }}
                        variant="fullWidth"
                        sx={{ borderBottom: 1, borderColor: "divider" }}
                    >
                        <Tab
                            icon={<NotificationsIcon />}
                            iconPosition="start"
                            label={`Récentes (${notifications.length})`}
                        />
                        <Tab
                            icon={<HistoryIcon />}
                            iconPosition="start"
                            label={`Historique (${historyNotifications.length})`}
                        />
                    </Tabs>
                </Card>
            </Stack>

            {/* Notifications List */}
            {displayedNotifications.length === 0 ? (
                <Card elevation={3}>
                    <CardContent>
                        <Stack spacing={2} alignItems="center" sx={{ py: 8 }}>
                            {tabValue === 0 ? (
                                <NotificationsIcon
                                    sx={{ fontSize: 80, color: "text.secondary" }}
                                />
                            ) : (
                                <HistoryIcon
                                    sx={{ fontSize: 80, color: "text.secondary" }}
                                />
                            )}
                            <Typography variant="h5" color="text.secondary">
                                {tabValue === 0 ? "Aucune Notification Récente" : "Aucun Historique"}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {tabValue === 0
                                    ? "Vous êtes à jour ! Aucune nouvelle notification pour le moment."
                                    : "Aucune notification ancienne à afficher."}
                            </Typography>
                        </Stack>
                    </CardContent>
                </Card>
            ) : (
                <Card elevation={3}>
                    <List sx={{ p: 0 }}>
                        {displayedNotifications.map((notification, index) => (
                            <Box key={notification.id}>
                                <ListItem
                                    sx={{
                                        bgcolor: notification.read
                                            ? "transparent"
                                            : getNotificationColor(notification.type) + "20",
                                        borderLeft: 4,
                                        borderColor: getNotificationColor(notification.type),
                                        "&:hover": {
                                            bgcolor: "action.hover",
                                        },
                                    }}
                                    secondaryAction={
                                        <Stack direction="row" spacing={1}>
                                            {!notification.read && (
                                                <IconButton
                                                    edge="end"
                                                    onClick={() =>
                                                        markAsRead(notification.id)
                                                    }
                                                    size="small"
                                                >
                                                    <MarkReadIcon />
                                                </IconButton>
                                            )}
                                            <IconButton
                                                edge="end"
                                                onClick={() => deleteNotification(notification.id)}
                                                size="small"
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Stack>
                                    }
                                >
                                    <ListItemIcon>
                                        {getNotificationIcon(notification.type)}
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={
                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: 1,
                                                }}
                                            >
                                                <Typography
                                                    variant="subtitle1"
                                                    fontWeight={
                                                        notification.read ? 400 : 600
                                                    }
                                                >
                                                    {notification.title}
                                                </Typography>
                                                {!notification.read && (
                                                    <Chip
                                                        label="Nouveau"
                                                        size="small"
                                                        color="primary"
                                                        sx={{ height: 20 }}
                                                    />
                                                )}
                                            </Box>
                                        }
                                        secondary={
                                            <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                                                <Typography variant="body2">
                                                    {notification.message}
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    {notification.timestamp}
                                                </Typography>
                                            </Stack>
                                        }
                                    />
                                </ListItem>
                                {index < displayedNotifications.length - 1 && <Divider />}
                            </Box>
                        ))}
                    </List>
                </Card>
            )}
        </Container>
    );
};

export default Notifications;
