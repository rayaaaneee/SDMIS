package sdmis.com.web_api.dtos

/**
 * Data transfer object for a route waypoint (latitude/longitude)
 */
data class RouteWaypointDto(
    val lat: Double,
    val lng: Double
)

/**
 * Data transfer object for a calculated route from frontend
 * Contains the route information calculated by Google Maps
 */
data class RouteDto(
    val vehicleId: Int,
    val incidentId: Int,
    val waypoints: List<RouteWaypointDto>,
    val distanceMeters: Int,
    val durationSeconds: Int
)
