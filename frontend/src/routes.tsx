import { Routes, Route } from "react-router-dom";

import Home from "./pages/home";
import Account from "./pages/account";
import Auth from "./pages/auth/auth";
import NotFound from "./pages/not-found";
import SignUp from "./pages/auth/signup";
import SignIn from "./pages/auth/signin";

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/account" element={<Account />} />

            <Route path="/auth" element={<Auth />} />
            <Route path="/auth/signup" element={<SignUp />} />
            <Route path="/auth/signin" element={<SignIn />} />

            <Route path="*" element={<NotFound />} />
        </Routes>
    );
};

export default AppRoutes;
