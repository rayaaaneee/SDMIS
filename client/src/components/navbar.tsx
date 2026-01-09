import React, { type FC } from "react";
import { Link, useLocation } from "react-router-dom";
import { useNotifications } from "@/hooks/use-notifications";
import { useAuth } from "@/hooks/use-auth";
import {
    AppBar,
    Box,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
    Button,
    Divider,
    useTheme,
    useMediaQuery,
    Badge,
    Avatar,
} from "@mui/material";
import {
    Menu as MenuIcon,
    Home as HomeIcon,
    Dashboard as DashboardIcon,
    Notifications as NotificationsIcon,
    AccountCircle as AccountIcon,
    AdminPanelSettings as AdminIcon,
    VpnKey as VpnKeyIcon,
    Api as ApiIcon,
    Logout as LogoutIcon,
} from "@mui/icons-material";
import keycloak from "@/auth/keycloak";
import { hasRole } from "@/auth/roles";
import { getUserProfile, getProfilePictureBlobUrl } from "@/lib/userApi";

const DRAWER_WIDTH = 260;

const handleLogout = () => {
    console.log("CLICK LOGOUT", {
        authenticatedBefore: keycloak.authenticated,
        redirect: window.location.origin + "/auth/signin",
    });

    keycloak.logout({
        redirectUri: window.location.origin + "/auth/signin",
    });
};

const NavBar: FC = () => {
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [profilePictureUrl, setProfilePictureUrl] = React.useState<string | null>(null);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const location = useLocation();
    const isDevelopment = import.meta.env.MODE === 'development' || import.meta.env.DEV;
    const { unreadCount } = useNotifications();
    const { user, isAuthenticated } = useAuth();

    // Fetch profile picture on component mount
    React.useEffect(() => {
        const fetchProfilePicture = async () => {
            if (isAuthenticated && user) {
                try {
                    const profile = await getUserProfile();
                    if (profile.profilePictureUrl) {
                        const blobUrl = await getProfilePictureBlobUrl(profile.username);
                        setProfilePictureUrl(blobUrl);
                    } else {
                        setProfilePictureUrl(null);
                    }
                } catch (error) {
                    console.error('Failed to fetch profile picture:', error);
                    setProfilePictureUrl(null);
                }
            }
        };

        fetchProfilePicture();
        
        // Cleanup: revoke blob URL when component unmounts or auth changes
        return () => {
            if (profilePictureUrl) {
                URL.revokeObjectURL(profilePictureUrl);
            }
        };
    }, [isAuthenticated, user]);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    // Check if user has admin role
    const isAdmin = hasRole("FRONT_ADMIN");

    const menuItems = [
        {
            section: 'Utilisateur',
            items: [
                { text: 'Accueil', icon: <HomeIcon />, path: '/' },
                { text: 'Profil', icon: <AccountIcon />, path: '/profile' },
                { text: 'Tableau de bord', icon: <DashboardIcon />, path: '/dashboard' },
                { 
                    text: 'Notifications', 
                    icon: unreadCount > 0 ? (
                        <Badge badgeContent={unreadCount} color="error">
                            <NotificationsIcon />
                        </Badge>
                    ) : (
                        <NotificationsIcon />
                    ), 
                    path: '/notifications' 
                },
            ]
        },
        // Conditionally show Admin section only if user has FRONT_ADMIN role
        ...(isAdmin ? [{
            section: 'Administration',
            items: [
                { text: 'Administration', icon: <AdminIcon />, path: '/admin' },
            ]
        }] : []),
        ...(isDevelopment ? [{
            section: 'Développement',
            items: [
                { text: 'Authentification', icon: <VpnKeyIcon />, path: '/auth/debug' },
                { text: 'Test API', icon: <ApiIcon />, path: '/api-test' }
            ]
        }] : []),
    ];

    const drawer = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Logo/Title Section */}
            <Box
                sx={{
                    p: 2,
                    borderBottom: 1,
                    borderColor: 'divider',
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                }}
            >
                {/* Profile Picture and Title in Horizontal Layout */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                    <Avatar
                        src={profilePictureUrl ? profilePictureUrl : undefined}
                        sx={{
                            width: 48,
                            height: 48,
                            bgcolor: 'primary.contrastText',
                            color: 'primary.main',
                            fontSize: '1.25rem',
                            fontWeight: 'bold',
                        }}
                    >
                        {(user?.name || user?.username || 'U').charAt(0).toUpperCase()}
                    </Avatar>
                    
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', width: 'fit-content' }}>
                            SDMIS
                        </Typography>
                    </Box>
                </Box>
            </Box>

            {/* Navigation Menu */}
            <List sx={{ flexGrow: 1, pt: 2 }}>
                {menuItems.map((section, sectionIndex) => (
                    <Box key={section.section}>
                        {/* Section Title */}
                        <Typography
                            variant="overline"
                            sx={{
                                px: 2,
                                py: 1,
                                display: 'block',
                                color: 'text.secondary',
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                letterSpacing: 1,
                            }}
                        >
                            {section.section}
                        </Typography>

                        {/* Section Items */}
                        {section.items.map((item) => {
                            const isActive = location.pathname === item.path || 
                                             location.pathname.startsWith(item.path + '/');
                            return (
                                <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                                    <ListItemButton
                                        component={Link}
                                        to={item.path}
                                        onClick={isMobile ? handleDrawerToggle : undefined}
                                        selected={isActive}
                                        sx={{
                                            mx: 1,
                                            borderRadius: 1.5,
                                            '&.Mui-selected': {
                                                bgcolor: 'primary.main',
                                                color: 'primary.contrastText',
                                                '&:hover': {
                                                    bgcolor: 'primary.dark',
                                                },
                                                '& .MuiListItemIcon-root': {
                                                    color: 'primary.contrastText',
                                                },
                                            },
                                            '&:hover': {
                                                bgcolor: 'action.hover',
                                            },
                                        }}
                                    >
                                        <ListItemIcon
                                            sx={{
                                                color: isActive ? 'primary.contrastText' : 'text.secondary',
                                                minWidth: 40,
                                            }}
                                        >
                                            {item.icon}
                                        </ListItemIcon>
                                        <ListItemText
                                            primary={item.text}
                                            primaryTypographyProps={{
                                                fontSize: '0.95rem',
                                                fontWeight: isActive ? 600 : 400,
                                            }}
                                        />
                                    </ListItemButton>
                                </ListItem>
                            );
                        })}

                        {/* Divider between sections (except last) */}
                        {sectionIndex < menuItems.length - 1 && (
                            <Divider sx={{ my: 2, mx: 2 }} />
                        )}
                    </Box>
                ))}
            </List>

            {/* Logout Button */}
            <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<LogoutIcon />}
                    onClick={handleLogout}
                    sx={{
                        borderRadius: 1.5,
                        textTransform: 'none',
                        fontWeight: 500,
                        color: '#ec4899',
                        borderColor: '#ec4899',
                        '&:hover': {
                            borderColor: '#db2777',
                            bgcolor: 'rgba(236, 72, 153, 0.04)',
                        }
                    }}
                >
                    Se déconnecter
                </Button>
            </Box>
        </Box>
    );

    return (
        <>
            {/* AppBar for Mobile */}
            {isMobile && (
                <AppBar
                    position="fixed"
                    sx={{
                        zIndex: (theme) => theme.zIndex.drawer + 1,
                    }}
                >
                    <Toolbar>
                        <IconButton
                            color="inherit"
                            edge="start"
                            onClick={handleDrawerToggle}
                            sx={{ mr: 2 }}
                        >
                            <MenuIcon />
                        </IconButton>
                        <Typography variant="h6" noWrap component="div">
                            SDMIS
                        </Typography>
                    </Toolbar>
                </AppBar>
            )}

            {/* Drawer - Permanent on desktop, temporary on mobile */}
            <Drawer
                variant={isMobile ? 'temporary' : 'permanent'}
                open={isMobile ? mobileOpen : true}
                onClose={handleDrawerToggle}
                ModalProps={{
                    keepMounted: true, // Better mobile performance
                }}
                sx={{
                    width: DRAWER_WIDTH,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: DRAWER_WIDTH,
                        boxSizing: 'border-box',
                        ...(isMobile && {
                            mt: '64px', // Height of AppBar
                        }),
                    },
                }}
            >
                {drawer}
            </Drawer>
        </>
    );
};

export default NavBar;
