import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/home";
import Account from "./pages/account";
import Auth from "./pages/auth/auth";
import NotFound from "./pages/not-found";

const AppRoutes = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/account" element={<Account />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;
