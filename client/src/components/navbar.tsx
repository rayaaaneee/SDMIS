import React from "react";
import { Link, useLocation } from "react-router-dom";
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
    useTheme,
    useMediaQuery,
} from "@mui/material";
import {
    Menu as MenuIcon,
    Home as HomeIcon,
    AccountCircle as AccountIcon,
    BugReport as DebugIcon,
    Logout as LogoutIcon,
} from "@mui/icons-material";
import keycloak from "@/auth/keycloak";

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

type NavBarProps = Record<string, never>;

const NavBar: React.FC<NavBarProps> = () => {
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const location = useLocation();
    const isDevelopment = import.meta.env.MODE === 'development' || import.meta.env.DEV;

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const menuItems = [
        { text: 'Home', icon: <HomeIcon />, path: '/' },
        { text: 'Account', icon: <AccountIcon />, path: '/account' },
        ...(isDevelopment ? [{ text: 'Debug', icon: <DebugIcon />, path: '/auth/debug' }] : []),
    ];

    const drawer = (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Logo/Title Section */}
            <Box
                sx={{
                    p: 3,
                    borderBottom: 1,
                    borderColor: 'divider',
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                }}
            >
                <Typography variant="h5" fontWeight={700}>
                    SDMIS
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    Smart Data Management
                </Typography>
            </Box>

            {/* Navigation Menu */}
            <List sx={{ flexGrow: 1, pt: 2 }}>
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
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
                                        fontWeight: isActive ? 600 : 400,
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>

            {/* Logout Button */}
            <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
                <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    startIcon={<LogoutIcon />}
                    onClick={handleLogout}
                    sx={{
                        borderRadius: 1.5,
                        textTransform: 'none',
                        fontWeight: 500,
                    }}
                >
                    Logout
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
