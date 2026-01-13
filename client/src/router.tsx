import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/home";
import Dashboard from "./pages/dashboard";
import Notifications from "./pages/notifications";
import DashboardIncidents from "./pages/dashboard/incidents";
import DashboardVehicles from "./pages/dashboard/vehicles";
import DashboardFirefighters from "./pages/dashboard/firefighters";
import DashboardBarracks from "./pages/dashboard/barracks";
import IncidentDetail from "./pages/dashboard/incident-detail";
import VehicleDetail from "./pages/dashboard/vehicle-detail";
import BarrackDetail from "./pages/dashboard/barrack-detail";
import FirefighterDetail from "./pages/dashboard/firefighter-detail";
import Profile from "./pages/profile";
import Admin from "./pages/admin";
import NotFound from "./pages/not-found";
import Forbidden from "./pages/forbidden";
import SignIn from "./pages/auth/signin";
import Verify2FA from "./pages/auth/verify-2fa";
import AuthDebug from "./pages/auth/debug";
import ApiTest from "./pages/api-test";
import ProtectedRoute from "./auth/ProtectedRoute";
import { ADMIN_ROLE } from "./lib/environment";

const Router = () => {
    return (
        <Routes>
            {/* Home route */}
            <Route path="/" element={<Home />} />

            {/* Dashboard routes */}
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/dashboard/incidents" element={<DashboardIncidents />} />
            <Route path="/dashboard/incident/:id" element={<IncidentDetail />} />

            <Route path="/dashboard/vehicles" element={<DashboardVehicles />} />
            <Route path="/dashboard/vehicle/:id" element={<VehicleDetail />} />

            <Route path="/dashboard/firefighters" element={<DashboardFirefighters />} />
            <Route path="/dashboard/firefighter/:id" element={<FirefighterDetail />} />

            <Route path="/dashboard/barracks" element={<DashboardBarracks />} />
            <Route path="/dashboard/barrack/:id" element={<BarrackDetail />} />

            <Route path="/notifications" element={<Notifications />} />
            <Route path="/notifications/history" element={<Notifications />} />

            {/* Profile route */}
            <Route path="/profile" element={<Profile />} />

            {/* Protected Admin Route - requires admin role from environment */}
            <Route
                path="/admin"
                element={
                    <ProtectedRoute requiredRoles={[ADMIN_ROLE]}>
                        <Admin />
                    </ProtectedRoute>
                }
            />

            {/* Authentication routes */}
            <Route path="/signin" element={<SignIn />} />
            {/* Legacy alias to avoid 404s if old links still point to /auth/signin */}
            <Route path="/auth/signin" element={<Navigate to="/signin" replace />} />
            <Route path="/auth/verify-2fa" element={<Verify2FA />} />
            <Route path="/auth/debug" element={<AuthDebug />} />
            <Route path="/api-test" element={<ApiTest />} />

            {/* About route - renders Home with modal opened by navbar */}
            <Route path="/about" element={<Home />} />

            {/* Fallback routes */}
            <Route path="/forbidden" element={<Forbidden />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default Router;
