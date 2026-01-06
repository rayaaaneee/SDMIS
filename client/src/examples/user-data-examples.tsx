// Example component showing how to access user data
import { useAuth } from "@/hooks/use-auth";

/**
 * Example 1: Simple display of user data
 */
export const UserGreeting = () => {
    const { user, isAuthenticated } = useAuth();
    
    if (!isAuthenticated || !user) {
        return <p>Please sign in</p>;
    }
    
    return (
        <div>
            <h2>Welcome, {user.username}! 👋</h2>
            <p>Email: {user.email}</p>
        </div>
    );
};

/*
 * Example 2: Conditional rendering based on user data
 */
export const UserDashboard = () => {
    const { user, isAuthenticated } = useAuth();
    
    return (
        <div>
            {isAuthenticated && user ? (
                <>
                    <h1>Dashboard for {user.username}</h1>
                    <div>
                        <p>Full Name: {user.name || "Not provided"}</p>
                        <p>Email: {user.email || "Not provided"}</p>
                    </div>
                </>
            ) : (
                <p>Access denied. Please log in.</p>
            )}
        </div>
    );
};

/*
 * Example 3: Using user data in console/debugging
 */
export const DebugUser = () => {
    const { user, isAuthenticated } = useAuth();
    
    const logUserData = () => {
        console.log("Is Authenticated:", isAuthenticated);
        console.log("User Data:", user);
        console.log("Username:", user?.username);
        console.log("Email:", user?.email);
        console.log("Name:", user?.name);
    };
    
    return (
        <button onClick={logUserData}>
            Log User Data to Console
        </button>
    );
};

/*
 * Example 4: Using user data for personalization
 */
export const PersonalizedHeader = () => {
    const { user } = useAuth();
    
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Bon matin";
        if (hour < 18) return "Bon après-midi";
        return "Bonsoir";
    };
    
    return (
        <header style={{ padding: "20px", background: "#f0f0f0" }}>
            <h1>{getGreeting()}, {user?.name || user?.username || "Invité"}!</h1>
        </header>
    );
};

/*
 * Example 5: Accessing user data in useEffect
 */
import { useEffect } from "react";

export const UserActivityTracker = () => {
    const { user, isAuthenticated } = useAuth();
    
    useEffect(() => {
        if (isAuthenticated && user) {
            // Track user activity
            console.log(`User ${user.username} is active`);
            
            // Could send analytics here
            // trackUserActivity(user.username);
        }
    }, [isAuthenticated, user]);
    
    return null; // This is a tracker component with no UI
};

/*
 * Example 6: Using user data with API calls
 */
import keycloak from "@/auth/keycloak";

export const UserProfileFetcher = () => {
    const { user } = useAuth();
    
    const fetchExtendedProfile = async () => {
        if (!user?.username) {
            console.error("No username available");
            return;
        }
        
        try {
            const response = await fetch(`/api/user/profile/${user.username}`, {
                headers: {
                    Authorization: `Bearer ${keycloak.token}`,
                },
            });
            
            const data = await response.json();
            console.log("Extended profile:", data);
            console.log("Current user context:", user);
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        }
    };
    
    return (
        <button onClick={fetchExtendedProfile}>
            Fetch Extended Profile
        </button>
    );
};
