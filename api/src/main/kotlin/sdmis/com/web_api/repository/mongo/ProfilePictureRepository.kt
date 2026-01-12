package sdmis.com.web_api.repository.mongo

import org.bson.types.ObjectId
import org.springframework.data.mongodb.repository.MongoRepository
import sdmis.com.web_api.models.ProfilePicture
import java.util.Optional

/**
 * Repository for ProfilePicture documents
 * 
 * Provides CRUD operations for profile picture metadata stored in MongoDB.
 * The actual image binary data is stored in GridFS.
 */
interface ProfilePictureRepository : MongoRepository<ProfilePicture, String> {
    
    /**
     * Find profile picture by user ID
     * Returns Optional to handle case where user has no profile picture
     */
    fun findByUserId(userId: String): Optional<ProfilePicture>
    
    /**
     * Delete profile picture by user ID
     * Returns number of documents deleted (0 or 1)
     */
    fun deleteByUserId(userId: String): Long
    
    /**
     * Check if user has a profile picture
     */
    fun existsByUserId(userId: String): Boolean
    
    /**
     * Find profile picture by GridFS file ID
     * Useful for cleanup operations
     */
    fun findByGridFsId(gridFsId: ObjectId): Optional<ProfilePicture>
}
