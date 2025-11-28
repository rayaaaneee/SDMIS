// import { Avatar, Menu as ChakraMenu, Portal } from "@chakra-ui/react"
// import { NavLink } from "react-router-dom";


// const Menu = () => {
//     return (
//         <ChakraMenu.Root positioning={{ placement: "left-end" }}>
//             <ChakraMenu.Trigger rounded="full" focusRing="outside">
//                 <Avatar.Root size="sm">
//                     <Avatar.Fallback name="Segun Adebayo" />
//                     <Avatar.Image src="https://bit.ly/sage-adebayo" />
//                 </Avatar.Root>
//             </ChakraMenu.Trigger>
//             <Portal>
//                 <ChakraMenu.Positioner>
//                     <ChakraMenu.Content>
//                         <ChakraMenu.Item as={NavLink} value="auth">Login</ChakraMenu.Item>
//                         {/* <ChakraMenu.Item value="account">Account</ChakraMenu.Item>
//                         <ChakraMenu.Item value="settings">Settings</ChakraMenu.Item> */}
//                         {/* <ChakraMenu.Item value="logout">Logout</ChakraMenu.Item> */}
//                     </ChakraMenu.Content>
//                 </ChakraMenu.Positioner>
//             </Portal>
//         </ChakraMenu.Root>
//     );
// }
// export default Menu;

import React from "react";
import { Link, Box, Flex, Text, Button, Stack } from "@chakra-ui/react";

// import { ReactComponent as Logo } from "../crown.svg";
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
        <NavBarContainer className="!bg-blue-400 items-center">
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
        <Box display={{ base: "block", md: "none" }} onClick={toggle}>
            {isOpen ? <CloseIcon /> : <MenuIcon />}
        </Box>
    );
};

const MenuItem = ({ children, to = "/" }: ChildrenProps & { to?: string }) => {
    if (!to) {
        // Pas de lien si "to" n'est pas fourni
        return (
            <Text display="block">
                {children}
            </Text>
        );
    }

    return (
        <Link href={to}>
            <Text display="block">
                {children}
            </Text>
        </Link>
    );
};

const MenuLinks = ({ isOpen }: { isOpen: boolean; isLast?: boolean }) => {
    return (
        <Box
            display={{ base: isOpen ? "block" : "none", md: "block" }}
            flexBasis={{ base: "100%", md: "auto" }}
        >
            <Stack
                gap={8}
                align="center"
                justify={["center", "space-between", "flex-end", "flex-end"]}
                direction={["column", "row", "row", "row"]}
                pt={[4, 4, 0, 0]}
            >
                <MenuItem to="/">Minha Conta</MenuItem>
                <MenuItem to="/how"> Meus Pedidos </MenuItem>
                <MenuItem to="/faetures"> Favoritos </MenuItem>
                <MenuItem to="/pricing"> Recomendados </MenuItem>
                <Button
                    onClick={handleLogout}
                    size="sm"
                    rounded="md"
                    color={["primary.500", "primary.500", "white", "black"]}
                    bg={["white", "white", "primary.500", "primary.500"]}
                    _hover={{
                        bg: ["primary.100", "primary.100", "primary.600", "primary.600"],
                    }}
                >
                    Logout
                </Button>
            </Stack>
        </Box>
    );
};

const NavBarContainer = ({ className, children }: ChildrenProps & OptionalClassNameInterface) => {
    return (
        <Flex
            as="nav"
            align="center"
            justify="space-between"
            wrap="wrap"
            w="100%"
            mb={8}
            p={8}
            bg={["primary.500", "primary.500", "transparent", "transparent"]}
            color={["white", "white", "primary.700", "primary.700"]}
            className={cn(className)}
        >
            {children}
        </Flex>
    );
};

export default NavBar;
