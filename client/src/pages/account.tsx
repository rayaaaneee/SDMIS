import { useState } from "react";
import {
    Box,
    Button,
    Card,
    Container,
    Flex,
    Heading,
    Input,
    Separator,
    Stack,
    Text,
    VStack,
} from "@chakra-ui/react";
import { useAuth } from "@/hooks/use-auth";
import { useModal } from "@/hooks/use-modal";

const Account = () => {
    const { user, isAuthenticated } = useAuth();
    const { showModal } = useModal();
    
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        username: user?.username || "",
        email: user?.email || "",
        name: user?.name || "",
    });

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setFormData({
            username: user?.username || "",
            email: user?.email || "",
            name: user?.name || "",
        });
    };

    const handleSave = () => {
        showModal(
            "Enregistrer les modifications",
            "Voulez-vous vraiment enregistrer ces modifications ?",
            {
                confirmText: "Enregistrer",
                cancelText: "Annuler",
                onConfirm: () => {
                    // TODO: Implement API call to save changes
                    console.log("Saving changes:", formData);
                    setIsEditing(false);
                    showModal("Succès", "Vos informations ont été mises à jour !");
                },
            }
        );
    };

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    if (!isAuthenticated) {
        return (
            <Flex justify="center" align="center" minH="100vh" w="full">
                <Text fontSize="xl" color="gray.500">
                    Non authentifié
                </Text>
            </Flex>
        );
    }

    return (
        <Box 
            w="full" 
            minH="100vh" 
            bgGradient="to-br"
            gradientFrom="blue.50"
            gradientTo="blue.100"
            py={8}
        >
            <Container maxW="4xl">
                <VStack gap={6} align="stretch">
                    {/* Header */}
                    <Box textAlign="center" mb={4}>
                        <Heading 
                            size="3xl" 
                            bgGradient="to-r"
                            gradientFrom="blue.500"
                            gradientTo="blue.700"
                            bgClip="text"
                            mb={2}
                        >
                            Mon Compte
                        </Heading>
                        <Text color="gray.600" fontSize="lg">
                            Gérez vos informations personnelles
                        </Text>
                    </Box>

                    {/* Profile Card */}
                    <Card.Root
                        bg="white"
                        borderRadius="2xl"
                        borderWidth="2px"
                        borderColor="blue.200"
                    >
                        <Card.Body p={8}>
                            <Stack gap={6}>
                                {/* Avatar Section */}
                                <Flex justify="center" mb={4}>
                                    <Box
                                        w="120px"
                                        h="120px"
                                        borderRadius="full"
                                        bgGradient="to-br"
                                        gradientFrom="blue.400"
                                        gradientTo="blue.600"
                                        display="flex"
                                        alignItems="center"
                                        justifyContent="center"
                                        color="white"
                                        fontSize="4xl"
                                        fontWeight="bold"
                                    >
                                        {user?.username?.charAt(0).toUpperCase() || "U"}
                                    </Box>
                                </Flex>

                                <Separator />

                                {/* Username Field */}
                                <Box>
                                    <Text 
                                        fontSize="sm" 
                                        fontWeight="semibold" 
                                        color="blue.700"
                                        mb={2}
                                    >
                                        Nom d'utilisateur
                                    </Text>
                                    {isEditing ? (
                                        <Input
                                            value={formData.username}
                                            onChange={(e) => handleChange("username", e.target.value)}
                                            size="lg"
                                            borderWidth="2px"
                                            borderColor="blue.300"
                                            focusRingColor="blue.500"
                                            _hover={{ borderColor: "blue.400" }}
                                            _focus={{ borderColor: "blue.500" }}
                                        />
                                    ) : (
                                        <Text fontSize="lg" color="gray.800">
                                            {user?.username || "Non défini"}
                                        </Text>
                                    )}
                                </Box>

                                {/* Email Field */}
                                <Box>
                                    <Text 
                                        fontSize="sm" 
                                        fontWeight="semibold" 
                                        color="blue.700"
                                        mb={2}
                                    />
                                    {isEditing ? (
                                        <Input
                                            value={formData.email}
                                            onChange={(e) => handleChange("email", e.target.value)}
                                            size="lg"
                                            type="email"
                                            borderWidth="2px"
                                            borderColor="blue.300"
                                            focusRingColor="blue.500"
                                            _hover={{ borderColor: "blue.400" }}
                                            _focus={{ borderColor: "blue.500" }}
                                        />
                                    ) : (
                                        <Text fontSize="lg" color="gray.800">
                                            {user?.email || "Non défini"}
                                        </Text>
                                    )}
                                </Box>

                                {/* Name Field */}
                                <Box>
                                    <Text 
                                        fontSize="sm" 
                                        fontWeight="semibold" 
                                        color="blue.700"
                                        mb={2}
                                    />
                                    {isEditing ? (
                                        <Input
                                            value={formData.name}
                                            onChange={(e) => handleChange("name", e.target.value)}
                                            size="lg"
                                            borderWidth="2px"
                                            borderColor="blue.300"
                                            focusRingColor="blue.500"
                                            _hover={{ borderColor: "blue.400" }}
                                            _focus={{ borderColor: "blue.500" }}
                                        />
                                    ) : (
                                        <Text fontSize="lg" color="gray.800">
                                            {user?.name || "Non défini"}
                                        </Text>
                                    )}
                                </Box>

                                <Separator />

                                {/* Action Buttons */}
                                <Flex gap={3} justify="flex-end">
                                    {isEditing ? (
                                        <>
                                            <Button
                                                onClick={handleCancel}
                                                variant="outline"
                                                colorPalette="gray"
                                                size="lg"
                                            >
                                                Annuler
                                            </Button>
                                            <Button
                                                onClick={handleSave}
                                                bgGradient="to-r"
                                                gradientFrom="blue.500"
                                                gradientTo="blue.600"
                                                color="white"
                                                size="lg"
                                                _hover={{
                                                    gradientFrom: "blue.600",
                                                    gradientTo: "blue.700",
                                                    transform: "translateY(-2px)",
                                                }}
                                                transition="all 0.2s"
                                            >
                                                Enregistrer
                                            </Button>
                                        </>
                                    ) : (
                                        <Button
                                            onClick={handleEdit}
                                            bg="blue.500"
                                            color="white"
                                            size="lg"
                                            paddingX="10px"                                            _hover={{
                                                bg: "blue.600",
                                                transform: "translateY(-2px)",
                                            }}
                                            transition="all 0.2s"
                                        >
                                            Modifier
                                        </Button>
                                    )}
                                </Flex>
                            </Stack>
                        </Card.Body>
                    </Card.Root>

                    {/* Security Card */}
                    <Card.Root
                        bg="white"
                        borderRadius="2xl"
                        borderWidth="2px"
                        borderColor="blue.200"
                    >
                        <Card.Body p={6}>
                            <Heading size="lg" color="blue.700" mb={4}>
                                Sécurité
                            </Heading>
                            <Stack gap={3}>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.700">Mot de passe</Text>
                                    <Button
                                        variant="outline"
                                        colorPalette="blue"
                                        size="sm"
                                        onClick={() => showModal(
                                            "Changer le mot de passe",
                                            "Cette fonctionnalité est gérée par Keycloak. Vous serez redirigé vers la page de gestion de compte."
                                        )}
                                    >
                                        Modifier
                                    </Button>
                                </Flex>
                                <Flex justify="space-between" align="center">
                                    <Text color="gray.700">Authentification à deux facteurs</Text>
                                    <Button
                                        variant="outline"
                                        colorPalette="blue"
                                        size="sm"
                                        onClick={() => showModal(
                                            "2FA",
                                            "L'authentification à deux facteurs peut être configurée dans Keycloak."
                                        )}
                                    >
                                        Configurer
                                    </Button>
                                </Flex>
                            </Stack>
                        </Card.Body>
                    </Card.Root>
                </VStack>
            </Container>
        </Box>
    );
};

export default Account;