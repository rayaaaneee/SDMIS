import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import Account from "./pages/account";
import NotFound from "./pages/not-found";
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<Account />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
