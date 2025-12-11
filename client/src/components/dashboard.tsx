import { Flex } from "@chakra-ui/react";
import Menu from "./vert-menu";
import Router from "@/router";
import type { ChildrenProps } from "@/types/children";
import Map from "./map";

export const Dashboard = ({ children }: ChildrenProps) => {
    return (
        <Flex gap={0} w="100%" minH="100vh">
            <Menu />
            <Flex flex={1} direction="column" overflow="auto">
                {children}
            </Flex>

            <Map />
        </Flex>
    );
};