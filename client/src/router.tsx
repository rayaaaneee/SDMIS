import { Routes, Route } from "react-router-dom";

import Home from "./pages/home";
import Profile from "./pages/profile";
import Admin from "./pages/admin";
import NotFound from "./pages/not-found";
import SignUp from "./pages/auth/signup";
import SignIn from "./pages/auth/signin";
import AuthDebug from "./pages/auth/debug";
import ApiTest from "./pages/api-test";

const Router = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<Admin />} />

            <Route path="/auth/signup" element={<SignUp />} />
            <Route path="/auth/signin" element={<SignIn />} />
            <Route path="/auth/debug" element={<AuthDebug />} />
            <Route path="/api-test" element={<ApiTest />} />

            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default Router;
