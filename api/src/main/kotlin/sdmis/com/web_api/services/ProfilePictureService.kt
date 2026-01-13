package sdmis.com.web_api.services

import com.mongodb.client.gridfs.model.GridFSFile
import org.bson.types.ObjectId
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.context.annotation.Profile
import org.springframework.data.mongodb.core.query.Criteria
import org.springframework.data.mongodb.core.query.Query
import org.springframework.data.mongodb.gridfs.GridFsTemplate
import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import sdmis.com.web_api.models.ProfilePicture
import sdmis.com.web_api.repository.mongo.ProfilePictureRepository
import java.io.InputStream

/**
 * Service for managing profile pictures using MongoDB GridFS
 * 
 * GridFS is MongoDB's specification for storing large files. It splits files
 * into chunks and stores them as separate documents, making it ideal for
 * storing profile pictures and other binary data.
 * 
 * Note: GridFsTemplate is optional for test profiles where MongoDB is disabled.
 */
@Service
@Profile("!test")
class ProfilePictureService(
    @Autowired(required = false)
    private val gridFsTemplate: GridFsTemplate?,
    private val profilePictureRepository: ProfilePictureRepository
) {

    /**
     * Store a profile picture for a user
     * 
     * If the user already has a profile picture, it will be deleted first
     * to maintain the one-picture-per-user constraint.
     * 
     * @param userId Username of the user
     * @param file Multipart file containing the image
     * @return ProfilePicture metadata document
     * @throws IllegalStateException if GridFS is not available (MongoDB disabled)
     */
    fun storeProfilePicture(userId: String, file: MultipartFile): ProfilePicture {
        if (gridFsTemplate == null) {
            throw IllegalStateException("MongoDB GridFS is not available. Profile picture upload requires MongoDB to be configured.")
        }

        // Delete existing profile picture if any
        deleteProfilePicture(userId)

        // Store file in GridFS
        val contentType = file.contentType ?: "image/jpeg"
        val gridFsId = gridFsTemplate.store(
            file.inputStream,
            "${userId}_${System.currentTimeMillis()}_${file.originalFilename}",
            contentType
        )

        // Create metadata document
        val profilePicture = ProfilePicture(
            userId = userId,
            filename = file.originalFilename ?: "profile.jpg",
            contentType = contentType,
            gridFsId = gridFsId,
            size = file.size
        )

        // Save metadata to Pictures collection
        return profilePictureRepository.save(profilePicture)
    }

    /**
     * Get profile picture metadata by user ID
     * 
     * @param userId Username of the user
     * @return ProfilePicture metadata if exists, null otherwise
     */
    fun getProfilePictureMetadata(userId: String): ProfilePicture? {
        return profilePictureRepository.findByUserId(userId).orElse(null)
    }

    /**
     * Get profile picture file from GridFS
     * 
     * @param gridFsId ObjectId of the GridFS file
     * @return Pair of (GridFSFile metadata, InputStream of file content)
     * @throws IllegalStateException if GridFS is not available (MongoDB disabled)
     */
    fun getProfilePictureFile(gridFsId: ObjectId): Pair<GridFSFile, InputStream>? {
        if (gridFsTemplate == null) {
            throw IllegalStateException("MongoDB GridFS is not available. Profile picture retrieval requires MongoDB to be configured.")
        }
        val query = Query(Criteria.where("_id").`is`(gridFsId))
        val gridFsFile = gridFsTemplate.findOne(query) ?: return null
        val inputStream = gridFsTemplate.getResource(gridFsFile).inputStream
        return Pair(gridFsFile, inputStream)
    }

    /**
     * Delete a user's profile picture
     * 
     * Deletes both the GridFS file and the metadata document
     * 
     * @param userId Username of the user
     * @return true if picture was deleted, false if user had no picture
     */
    fun deleteProfilePicture(userId: String): Boolean {
        val profilePicture = profilePictureRepository.findByUserId(userId).orElse(null)
            ?: return false

        // Delete from GridFS only if available
        if (gridFsTemplate != null) {
            val query = Query(Criteria.where("_id").`is`(profilePicture.gridFsId))
            gridFsTemplate.delete(query)
        }

        // Delete metadata document
        profilePictureRepository.deleteByUserId(userId)

        return true
    }

    /**
     * Check if user has a profile picture
     * 
     * @param userId Username of the user
     * @return true if user has a profile picture
     */
    fun hasProfilePicture(userId: String): Boolean {
        return profilePictureRepository.existsByUserId(userId)
    }

    /**
     * Get all profile pictures (for admin purposes)
     * 
     * @return List of all ProfilePicture metadata documents
     */
    fun getAllProfilePictures(): List<ProfilePicture> {
        return profilePictureRepository.findAll()
    }
}
