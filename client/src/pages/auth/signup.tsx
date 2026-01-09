import keycloak from "../../auth/keycloak";

const SignUp = () => {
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
