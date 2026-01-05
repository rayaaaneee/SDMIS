import React from "react";
import { Link } from "react-router-dom";
import type { ChildrenProps } from "@/types/children";
import type { OptionalClassNameInterface } from "@/types/classname";
import { cn } from "@/lib/utils";

import keycloak from "@/auth/keycloak";

const handleLogout = () => {
    console.log("CLICK LOGOUT", {
        authenticatedBefore: keycloak.authenticated,
        redirect: window.location.origin + "/auth/signin",
    });

    keycloak.logout({
        redirectUri: window.location.origin + "/auth/signin",
    });
};

const NavBar = () => {
    const [isOpen, setIsOpen] = React.useState(false);

    const toggle = () => setIsOpen(!isOpen);

    return (
        <NavBarContainer className="!bg-blue-200">
            {/* <Logo /> */}
            <MenuToggle toggle={toggle} isOpen={isOpen} />
            <MenuLinks isOpen={isOpen} />
        </NavBarContainer>
    );
};

const CloseIcon = () => (
    <svg width="24" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
        <title>Close</title>
        <path
            fill="white"
            d="M9.00023 7.58599L13.9502 2.63599L15.3642 4.04999L10.4142 8.99999L15.3642 13.95L13.9502 15.364L9.00023 10.414L4.05023 15.364L2.63623 13.95L7.58623 8.99999L2.63623 4.04999L4.05023 2.63599L9.00023 7.58599Z"
        />
    </svg>
);

const MenuIcon = () => (
    <svg
        width="24px"
        viewBox="0 0 20 20"
        xmlns="http://www.w3.org/2000/svg"
        fill="white"
    >
        <title>Menu</title>
        <path d="M0 3h20v2H0V3zm0 6h20v2H0V9zm0 6h20v2H0v-2z" />
    </svg>
);

const MenuToggle = ({ toggle, isOpen }: { toggle: () => void; isOpen: boolean }) => {
    return (
        <div className="block md:hidden cursor-pointer" onClick={toggle}>
            {isOpen ? <CloseIcon /> : <MenuIcon />}
        </div>
    );
};

const MenuItem = ({ children, to = "/" }: ChildrenProps & { to?: string }) => {
    if (!to) {
        // Pas de lien si "to" n'est pas fourni
        return (
            <span className="block text-white">
                {children}
            </span>
        );
    }

    return (
        <Link to={to} className="block text-white hover:text-gray-200 transition-colors">
            {children}
        </Link>
    );
};

const MenuLinks = ({ isOpen }: { isOpen: boolean; isLast?: boolean }) => {
    return (
        <div className={`${isOpen ? "block" : "hidden"} md:block w-full md:w-auto`}>
            <div className="flex flex-col gap-8 items-stretch justify-start pt-4 md:pt-0">
                <MenuItem to="/">Home</MenuItem>
                <MenuItem to="/account">Account</MenuItem>
                <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-sm rounded-md bg-white text-blue-500 hover:bg-blue-100 transition-colors"
                >
                    Logout
                </button>
            </div>
        </div>
    );
};

const NavBarContainer = ({ className, children }: ChildrenProps & OptionalClassNameInterface) => {
    return (
        <nav
            className={cn(
                "flex flex-col items-start justify-start w-full md:w-[250px] min-h-screen p-8 bg-blue-500 text-white",
                className
            )}
        >
            {children}
        </nav>
    );
};

export default NavBar;
