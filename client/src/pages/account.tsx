import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useModal } from "@/hooks/use-modal";

const Account = () => {
    const { user } = useAuth();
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

    return (
        <div className="w-full min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <div className="flex flex-col gap-6">
                    {/* Header */}
                    <div className="text-center mb-4">
                        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent mb-2">
                            Mon Compte
                        </h1>
                        <p className="text-gray-600 text-lg">
                            Gérez vos informations personnelles
                        </p>
                    </div>

                    {/* Profile Card */}
                    <div className="bg-white rounded-2xl border-2 border-blue-200 p-8">
                        <div className="flex flex-col gap-6">
                            {/* Avatar Section */}
                            <div className="flex justify-center mb-4">
                                <div className="w-[120px] h-[120px] rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-4xl font-bold">
                                    {user?.username?.charAt(0).toUpperCase() || "U"}
                                </div>
                            </div>

                            <hr className="border-gray-200" />

                            {/* Username Field */}
                            <div>
                                <label className="block text-sm font-semibold text-blue-700 mb-2">
                                    Nom d'utilisateur
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.username}
                                        onChange={(e) => handleChange("username", e.target.value)}
                                        className="w-full px-4 py-3 text-lg border-2 border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-blue-400 transition-colors"
                                    />
                                ) : (
                                    <p className="text-lg text-gray-800">
                                        {user?.username || "Non défini"}
                                    </p>
                                )}
                            </div>

                            {/* Email Field */}
                            <div>
                                <label className="block text-sm font-semibold text-blue-700 mb-2">
                                    Email
                                </label>
                                {isEditing ? (
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => handleChange("email", e.target.value)}
                                        className="w-full px-4 py-3 text-lg border-2 border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-blue-400 transition-colors"
                                    />
                                ) : (
                                    <p className="text-lg text-gray-800">
                                        {user?.email || "Non défini"}
                                    </p>
                                )}
                            </div>

                            {/* Name Field */}
                            <div>
                                <label className="block text-sm font-semibold text-blue-700 mb-2">
                                    Nom complet
                                </label>
                                {isEditing ? (
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => handleChange("name", e.target.value)}
                                        className="w-full px-4 py-3 text-lg border-2 border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-blue-400 transition-colors"
                                    />
                                ) : (
                                    <p className="text-lg text-gray-800">
                                        {user?.name || "Non défini"}
                                    </p>
                                )}
                            </div>

                            <hr className="border-gray-200" />

                            {/* Action Buttons */}
                            <div className="flex gap-3 justify-end">
                                {isEditing ? (
                                    <>
                                        <button
                                            onClick={handleCancel}
                                            className="px-6 py-3 text-lg border-2 border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={handleSave}
                                            className="px-6 py-3 text-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-md hover:from-blue-600 hover:to-blue-700 hover:-translate-y-0.5 transition-all"
                                        >
                                            Enregistrer
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={handleEdit}
                                        className="px-10 py-3 text-lg bg-blue-500 text-white rounded-md hover:bg-blue-600 hover:-translate-y-0.5 transition-all"
                                    >
                                        Modifier
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Security Card */}
                    <div className="bg-white rounded-2xl border-2 border-blue-200 p-6">
                        <h2 className="text-2xl font-bold text-blue-700 mb-4">
                            Sécurité
                        </h2>
                        <div className="flex flex-col gap-3">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-700">Mot de passe</span>
                                <button
                                    onClick={() => showModal(
                                        "Changer le mot de passe",
                                        "Cette fonctionnalité est gérée par Keycloak. Vous serez redirigé vers la page de gestion de compte."
                                    )}
                                    className="px-4 py-2 text-sm border-2 border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 transition-colors"
                                >
                                    Modifier
                                </button>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-700">Authentification à deux facteurs</span>
                                <button
                                    onClick={() => showModal(
                                        "2FA",
                                        "L'authentification à deux facteurs peut être configurée dans Keycloak."
                                    )}
                                    className="px-4 py-2 text-sm border-2 border-blue-500 text-blue-500 rounded-md hover:bg-blue-50 transition-colors"
                                >
                                    Configurer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
};

export default Account;