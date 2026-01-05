package sdmis.com.web_api.controllers

import org.springframework.web.bind.annotation.*
import org.springframework.security.core.Authentication
import org.springframework.security.oauth2.jwt.Jwt

data class UserProfileResponse(
    val username: String,
    val email: String?,
    val name: String?,
    val firstName: String?,
    val lastName: String?
)

data class UpdateProfileRequest(
    val name: String?,
    val email: String?
)

@RestController
@RequestMapping("/api/user")
class UserController {

    @GetMapping("/profile")
    fun getUserProfile(authentication: Authentication): UserProfileResponse {
        val jwt = authentication.principal as Jwt
        
        return UserProfileResponse(
            username = jwt.claims["preferred_username"] as? String ?: "",
            email = jwt.claims["email"] as? String,
            name = jwt.claims["name"] as? String,
            firstName = jwt.claims["given_name"] as? String,
            lastName = jwt.claims["family_name"] as? String
        )
    }

    @PutMapping("/profile")
    fun updateUserProfile(
        @RequestBody request: UpdateProfileRequest,
        authentication: Authentication
    ): Map<String, String> {
        // TODO: Implement Keycloak Admin API call to update user
        // For now, just return success message
        return mapOf(
            "message" to "Profile update not yet implemented. This requires Keycloak Admin API integration."
        )
    }
}
