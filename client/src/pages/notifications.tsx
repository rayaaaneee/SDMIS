import { type FC } from "react";
import { useNotifications } from "@/hooks/use-notifications";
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
} from "@mui/material";
import {
    Notifications as NotificationsIcon,
    Warning as WarningIcon,
    Info as InfoIcon,
    CheckCircle as SuccessIcon,
    Delete as DeleteIcon,
    MarkEmailRead as MarkReadIcon,
} from "@mui/icons-material";

const Notifications: FC = () => {
    const theme = useTheme();
    const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } =
        useNotifications();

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
            <Stack spacing={3} sx={{ mb: 4 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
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
                </Box>
            </Stack>

            {/* Notifications List */}
            {notifications.length === 0 ? (
                <Card elevation={3}>
                    <CardContent>
                        <Stack spacing={2} alignItems="center" sx={{ py: 8 }}>
                            <NotificationsIcon
                                sx={{ fontSize: 80, color: "text.secondary" }}
                            />
                            <Typography variant="h5" color="text.secondary">
                                Aucune Notification
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Vous êtes à jour ! Aucune nouvelle notification pour le moment.
                            </Typography>
                        </Stack>
                    </CardContent>
                </Card>
            ) : (
                <Card elevation={3}>
                    <List sx={{ p: 0 }}>
                        {notifications.map((notification, index) => (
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
                                {index < notifications.length - 1 && <Divider />}
                            </Box>
                        ))}
                    </List>
                </Card>
            )}
        </Container>
    );
};

export default Notifications;
