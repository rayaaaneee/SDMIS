import React, { type FC, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useNotifications } from "@/hooks/use-notifications";
import { useAuth } from "@/hooks/use-auth";
import {
    Box,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Button,
    Divider,
    useTheme,
    useMediaQuery,
    Badge,
    Avatar,
    Dialog,
    DialogTitle,
    DialogContent,
    Chip,
    Stack,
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
    Info as InfoIcon,
    LocalFireDepartment as FireIcon,
    Close as CloseIcon,
} from "@mui/icons-material";

import keycloak from "@/auth/keycloak";

import { hasRole } from "@/auth/roles";
import { ADMIN_ROLE } from "@/lib/environment";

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
    const [aboutOpen, setAboutOpen] = React.useState(false);
    const [profilePictureUrl, setProfilePictureUrl] = React.useState<string | null>(null);
    // Store the actual page path (ignoring /about) for menu highlighting
    const [actualPath, setActualPath] = React.useState<string>('/');
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const location = useLocation();
    const isDevelopment = import.meta.env.MODE === 'development' || import.meta.env.DEV;
    const { unreadCount } = useNotifications();
    const { user, isAuthenticated } = useAuth();

    // Handle /about URL on initial load - keep URL but show home in background
    useEffect(() => {
        if (location.pathname === '/about') {
            // If loading /about directly, show home page in background but keep URL
            // Use timeout to avoid cascading renders warning
            const timer = setTimeout(() => {
                setActualPath('/');
                setAboutOpen(true);
            }, 0);
            return () => clearTimeout(timer);
        } else {
            // Update actual path when navigating to real pages
            const timer = setTimeout(() => setActualPath(location.pathname), 0);
            return () => clearTimeout(timer);
        }
    }, [location.pathname]);

    // Open about modal and update URL (without navigation)
    const handleAboutOpen = () => {
        setAboutOpen(true);
        // Change URL to /about without navigating (keeps current page in background)
        window.history.pushState({ aboutModal: true, previousPath: actualPath }, '', '/about');
    };

    // Close about modal and restore previous URL
    const handleAboutClose = () => {
        setAboutOpen(false);
        // Restore the actual page URL without navigation
        window.history.replaceState(null, '', actualPath);
    };

    // Handle browser back/forward buttons
    useEffect(() => {
        const handlePopState = (event: PopStateEvent) => {
            if (event.state?.aboutModal) {
                setAboutOpen(true);
            } else {
                setAboutOpen(false);
            }
        };
        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    // Fetch profile picture on component mount
    React.useEffect(() => {
        let blobUrl: string | null = null;
        
        const fetchProfilePicture = async () => {
            if (isAuthenticated && user) {
                try {
                    const profile = await getUserProfile();
                    if (profile.profilePictureUrl) {
                        blobUrl = await getProfilePictureBlobUrl(profile.username);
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
            if (blobUrl) {
                URL.revokeObjectURL(blobUrl);
            }
        };
    }, [isAuthenticated, user]);

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    // Check if user has admin role
    const isAdmin = hasRole(ADMIN_ROLE);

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
            {/* Close button for mobile */}
            {isMobile && (
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        p: 1,
                        borderBottom: 1,
                        borderColor: 'divider',
                    }}
                >
                    <IconButton
                        onClick={handleDrawerToggle}
                        sx={{
                            color: 'text.secondary',
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
            )}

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
                        {(user?.username || user?.name || 'U').charAt(0).toUpperCase()}
                    </Avatar>
                    
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h5" component="div" sx={{ fontWeight: 'bold', width: 'fit-content', color: "white" }}>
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
                            // Use actualPath for menu highlighting (ignores /about URL)
                            const isActive = actualPath === item.path || 
                                             actualPath.startsWith(item.path + '/');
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

            {/* About & Logout Section */}
            <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                <Button
                    fullWidth
                    variant="text"
                    startIcon={<InfoIcon />}
                    onClick={handleAboutOpen}
                    sx={{
                        mb: 1.5,
                        borderRadius: 1.5,
                        textTransform: 'none',
                        fontWeight: 500,
                        color: 'text.secondary',
                        justifyContent: 'flex-start',
                        px: 2,
                        '&:hover': {
                            bgcolor: 'action.hover',
                        }
                    }}
                >
                    À propos
                </Button>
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
            {/* Floating Hamburger Menu Button for Mobile */}
            {isMobile && (
                <IconButton
                    onClick={handleDrawerToggle}
                    sx={{
                        position: 'fixed',
                        top: 16,
                        right: 16,
                        zIndex: (theme) => theme.zIndex.drawer + 50,
                        bgcolor: 'primary.main',
                        color: 'white',
                        width: 56,
                        height: 56,
                        boxShadow: 3,
                        '&:hover': {
                            bgcolor: 'primary.dark',
                            boxShadow: 6,
                        },
                        transition: 'all 0.3s ease',
                    }}
                >
                    <MenuIcon />
                </IconButton>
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
                    width: isMobile ? '85%' : DRAWER_WIDTH,
                    flexShrink: 0,
                    zIndex: (theme) => theme.zIndex.drawer + 100,
                    '& .MuiDrawer-paper': {
                        width: isMobile ? '85%' : DRAWER_WIDTH,
                        maxWidth: isMobile ? '320px' : DRAWER_WIDTH,
                        boxSizing: 'border-box',
                        zIndex: (theme) => theme.zIndex.drawer + 100,
                        '@media (max-width: 425px)': {
                            width: '100%',
                            maxWidth: '100%',
                        },
                    },
                    '& .MuiBackdrop-root': {
                        zIndex: (theme) => theme.zIndex.drawer + 99,
                    },
                }}
            >
                {drawer}
            </Drawer>

            {/* About Dialog */}
            <Dialog
                open={aboutOpen}
                onClose={handleAboutClose}
                maxWidth="sm"
                fullWidth
                onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                        handleAboutClose();
                    }
                }}
                PaperProps={{
                    sx: { borderRadius: 3 }
                }}
            >
                <DialogTitle sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <FireIcon sx={{
                            fontSize: 32,
                            '& path': {
                                fill: 'white',
                            },
                        }} />
                        <Typography variant="h5" fontWeight="bold" color="white">
                            SDMIS
                        </Typography>
                    </Box>
                    <IconButton 
                        onClick={handleAboutClose}
                        sx={{ color: 'primary.contrastText' }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                    <Typography variant="subtitle1" color="text.secondary" gutterBottom sx={{ mt: 2 }}>
                        Système de Gestion des Moyens d'Intervention des Sapeurs-Pompiers
                    </Typography>
                    
                    <Divider sx={{ my: 2 }} />

                    <Typography variant="body1" paragraph>
                        SDMIS est une plateforme complète de gestion des interventions d'urgence 
                        conçue pour les services départementaux d'incendie et de secours.
                    </Typography>

                    <Typography variant="h6" gutterBottom sx={{ mt: 3, fontWeight: 600 }}>
                        🎯 Objectifs
                    </Typography>
                    <Typography variant="body2" color="text.secondary" paragraph>
                        Permettre aux centres de secours de suivre et gérer en temps réel leurs 
                        véhicules, personnels, casernes et interventions pour une coordination 
                        optimale des opérations de secours.
                    </Typography>

                    <Typography variant="h6" gutterBottom sx={{ mt: 2, fontWeight: 600 }}>
                        ✨ Fonctionnalités principales
                    </Typography>
                    <Stack spacing={1} sx={{ mb: 2 }}>
                        {[
                            '🗺️ Carte interactive avec suivi GPS des véhicules',
                            '🚒 Gestion des véhicules et leur disponibilité',
                            '👨‍🚒 Administration du personnel pompier',
                            '🏢 Gestion des casernes et leurs capacités',
                            '🚨 Suivi des incidents et affectation des équipes',
                            '📊 Tableau de bord avec statistiques en temps réel',
                        ].map((feature, index) => (
                            <Typography key={index} variant="body2" color="text.secondary">
                                {feature}
                            </Typography>
                        ))}
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                        🛠️ Technologies
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" gap={1} sx={{ mb: 3 }}>
                        {['React', 'TypeScript', 'Material UI', 'Vite', 'Kotlin', 'Spring Boot', 'PostgreSQL', 'MongoDB', 'Keycloak', 'RabbitMQ', 'Docker', 'Nginx'].map((tech) => (
                            <Chip 
                                key={tech} 
                                label={tech} 
                                size="small" 
                                variant="outlined"
                                sx={{ borderRadius: 1 }}
                            />
                        ))}
                    </Stack>

                    <Box sx={{ 
                        bgcolor: '#b3d5ff', 
                        borderRadius: 2, 
                        p: 2,
                        textAlign: 'center',
                        color: "black"
                    }}>
                        <Typography variant="body2">
                            Projet CPE Lyon — 4ème année
                        </Typography>
                        <Typography variant="caption">
                            Version 1.0.0 • 2025-2026
                        </Typography>
                    </Box>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default NavBar;
