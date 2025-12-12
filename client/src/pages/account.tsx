import { Flex, Spinner, Text, VStack } from "@chakra-ui/react";

const Account = () => {
    return (
        <Flex justify="center" align="center" minH="100vh" minW={"100%"}>
            <VStack colorPalette="teal">
                <Spinner color="colorPalette.600" />
                <Text color="colorPalette.600">Loading...</Text>
            </VStack>
        </Flex>
    )
}

export default Account;