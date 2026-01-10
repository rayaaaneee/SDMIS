import { Routes, Route } from "react-router-dom";

import Home from "./pages/home";
import Profile from "./pages/profile";
import Admin from "./pages/admin";
import NotFound from "./pages/not-found";
import Forbidden from "./pages/forbidden";
import SignUp from "./pages/auth/signup";
import SignIn from "./pages/auth/signin";
import AuthDebug from "./pages/auth/debug";
import ApiTest from "./pages/api-test";
import ProtectedRoute from "./auth/ProtectedRoute";
import { ADMIN_ROLE } from "./lib/environment";

const Router = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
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

            <Route path="/auth/signup" element={<SignUp />} />
            <Route path="/auth/signin" element={<SignIn />} />
            <Route path="/auth/debug" element={<AuthDebug />} />
            <Route path="/api-test" element={<ApiTest />} />

            <Route path="/forbidden" element={<Forbidden />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default Router;
