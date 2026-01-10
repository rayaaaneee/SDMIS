// MongoDB initialization script for Pictures collection
// This script runs automatically when MongoDB container starts for the first time

// Switch to the sdmis_files database
db = db.getSiblingDB('sdmis_files');

// Create Pictures collection with validation schema
db.createCollection('Pictures', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'filename', 'contentType', 'uploadDate', 'gridFsId'],
      properties: {
        userId: {
          bsonType: 'string',
          description: 'Username of the user who owns this picture - required'
        },
        filename: {
          bsonType: 'string',
          description: 'Original filename of the uploaded picture - required'
        },
        contentType: {
          bsonType: 'string',
          description: 'MIME type of the picture (e.g., image/jpeg) - required'
        },
        uploadDate: {
          bsonType: 'date',
          description: 'Date and time when the picture was uploaded - required'
        },
        gridFsId: {
          bsonType: 'objectId',
          description: 'Reference to GridFS file ID - required'
        },
        size: {
          bsonType: 'long',
          description: 'File size in bytes'
        }
      }
    }
  }
});

// Create unique index on userId to ensure one profile picture per user
db.Pictures.createIndex({ userId: 1 }, { unique: true });

// Create index on gridFsId for faster lookups
db.Pictures.createIndex({ gridFsId: 1 });

// Create index on uploadDate for sorting and filtering
db.Pictures.createIndex({ uploadDate: -1 });

print('✅ Pictures collection created successfully');
print('✅ Unique index on userId created');
print('✅ Index on gridFsId created');
print('✅ Index on uploadDate created');
