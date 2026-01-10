import { Routes, Route } from "react-router-dom";

import Home from "./pages/home";
import Dashboard from "./pages/dashboard";
import Notifications from "./pages/notifications";
import DashboardIncidents from "./pages/dashboard/incidents";
import DashboardVehicles from "./pages/dashboard/vehicles";
import DashboardFirefighters from "./pages/dashboard/firefighters";
import DashboardBarracks from "./pages/dashboard/barracks";
import Profile from "./pages/profile";
import Admin from "./pages/admin";
import NotFound from "./pages/not-found";
import Forbidden from "./pages/forbidden";
import SignUp from "./pages/auth/signup";
import SignIn from "./pages/auth/signin";
import AuthDebug from "./pages/auth/debug";
import ApiTest from "./pages/api-test";
import ProtectedRoute from "./auth/ProtectedRoute";

const Router = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/incidents" element={<DashboardIncidents />} />
            <Route path="/dashboard/vehicles" element={<DashboardVehicles />} />
            <Route path="/dashboard/firefighters" element={<DashboardFirefighters />} />
            <Route path="/dashboard/barracks" element={<DashboardBarracks />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/notifications/history" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />

            {/* Protected Admin Route - requires FRONT_ADMIN role */}
            <Route
                path="/admin"
                element={
                    <ProtectedRoute requiredRoles={["FRONT_ADMIN"]}>
                        <Admin />
                    </ProtectedRoute>
                }
            />

            <Route path="/auth/signup" element={<SignUp />} />
            <Route path="/auth/signin" element={<SignIn />} />
            <Route path="/auth/debug" element={<AuthDebug />} />
            <Route path="/api-test" element={<ApiTest />} />
            
            {/* About route - renders Home with modal opened by navbar */}
            <Route path="/about" element={<Home />} />

            <Route path="/forbidden" element={<Forbidden />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default Router;
