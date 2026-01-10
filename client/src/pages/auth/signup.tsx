import keycloak from "../../auth/keycloak";
import { usePageTitle } from "@/hooks/use-page-title";

const SignUp = () => {
    usePageTitle("Inscription");
    const handleSignUp = () => {
        keycloak.register();  // ← ouvre la page d’inscription Keycloak
    };

    return (
        <div>
            <h1>Créer un compte</h1>
            <button onClick={handleSignUp}>S'inscrire</button>
        </div>
    );
};

export default SignUp;
