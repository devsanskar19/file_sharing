import multer from 'multer';
import mongoose from 'mongoose';
import File from '../models/file.js';


// ==========================================
// MULTER
// ==========================================

// Store uploaded file temporarily in memory.
// It will then be saved directly to MongoDB GridFS.
const storage = multer.memoryStorage();

export const upload = multer({
    storage: storage
});


// ==========================================
// GRIDFS BUCKET
// ==========================================

const getBucket = () => {

    if (mongoose.connection.readyState !== 1) {

        throw new Error(
            'MongoDB connection is not ready'
        );

    }

    return new mongoose.mongo.GridFSBucket(
        mongoose.connection.db,
        {
            bucketName: 'uploads'
        }
    );

};


// ==========================================
// UPLOAD FILE
// ==========================================

export const uploadImage = async (req, res) => {

    try {

        console.log("UPLOAD CONTROLLER HIT");

        if (!req.file) {

            return res.status(400).json({
                message: "No file uploaded"
            });

        }

        const bucket = getBucket();


        // Create GridFS upload stream
        const uploadStream = bucket.openUploadStream(
            req.file.originalname,
            {
                contentType: req.file.mimetype,
                metadata: {
                    originalName: req.file.originalname
                }
            }
        );


        uploadStream.end(req.file.buffer);


        uploadStream.on(
            'error',
            async (error) => {

                console.error(
                    "GridFS upload error:",
                    error
                );

                return res.status(500).json({

                    message:
                        "Error uploading file",

                    error:
                        error.message

                });

            }
        );


        uploadStream.on(
            'finish',
            async () => {

                try {

                    console.log(
                        "FILE SAVED TO GRIDFS:",
                        uploadStream.id
                    );


                    // Save file information in MongoDB
                    const file = await File.create({

                        filename:
                            req.file.originalname,

                        originalName:
                            req.file.originalname,

                        gridFsId:
                            uploadStream.id,

                        size:
                            req.file.size,

                        mimeType:
                            req.file.mimetype

                    });


                    console.log(
                        "FILE INFORMATION SAVED:",
                        file
                    );


                    return res.status(201).json({

                        message:
                            "File uploaded successfully",

                        file:
                            file

                    });

                } catch (error) {

                    console.error(
                        "Error saving file information:",
                        error
                    );


                    // Remove GridFS file if metadata
                    // could not be saved
                    try {

                        await bucket.delete(
                            uploadStream.id
                        );

                    } catch (deleteError) {

                        console.error(
                            "Error deleting GridFS file:",
                            deleteError
                        );

                    }


                    return res.status(500).json({

                        message:
                            "Error saving file information",

                        error:
                            error.message

                    });

                }

            }
        );

    } catch (error) {

        console.error(
            "Error uploading file:",
            error
        );

        return res.status(500).json({

            message:
                "Error uploading file",

            error:
                error.message

        });

    }

};


// ==========================================
// GET ALL FILES
// ==========================================

export const getFiles = async (req, res) => {

    try {

        const files = await File
            .find()
            .sort({
                createdAt: -1
            });


        return res.status(200).json(files);

    } catch (error) {

        console.error(
            "Error while getting files:",
            error
        );

        return res.status(500).json({

            message:
                "Error while getting files"

        });

    }

};


// ==========================================
// DOWNLOAD FILE
// ==========================================

export const downloadFile = async (req, res) => {

    try {

        const file = await File.findById(
            req.params.id
        );


        if (!file) {

            return res.status(404).json({

                message:
                    "File not found"

            });

        }


        const bucket = getBucket();


        // Set download headers
        res.setHeader(
            'Content-Type',
            file.mimeType
        );

        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${encodeURIComponent(file.originalName)}"`
        );


        const downloadStream = bucket.openDownloadStream(
            file.gridFsId
        );


        downloadStream.on(
            'error',
            (error) => {

                console.error(
                    "GridFS download error:",
                    error
                );

                if (!res.headersSent) {

                    res.status(404).json({

                        message:
                            "Physical file not found"

                    });

                }

            }
        );


        downloadStream.pipe(res);

    } catch (error) {

        console.error(
            "Error downloading file:",
            error
        );

        return res.status(500).json({

            message:
                "Error downloading file",

            error:
                error.message

        });

    }

};


// ==========================================
// PREVIEW FILE
// ==========================================

export const previewFile = async (req, res) => {

    try {

        const file = await File.findById(
            req.params.id
        );


        if (!file) {

            return res.status(404).json({

                message:
                    "File not found"

            });

        }


        // Browser-previewable file types
        const previewableTypes = [

            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'application/pdf'

        ];


        if (
            !previewableTypes.includes(
                file.mimeType
            )
        ) {

            return res.status(400).json({

                message:
                    "Preview is not available for this file type"

            });

        }


        const bucket = getBucket();


        // Tell browser to display the file
        res.setHeader(
            'Content-Type',
            file.mimeType
        );

        res.setHeader(
            'Content-Disposition',
            'inline'
        );


        const previewStream = bucket.openDownloadStream(
            file.gridFsId
        );


        previewStream.on(
            'error',
            (error) => {

                console.error(
                    "GridFS preview error:",
                    error
                );

                if (!res.headersSent) {

                    res.status(404).json({

                        message:
                            "Physical file not found"

                    });

                }

            }
        );


        previewStream.pipe(res);

    } catch (error) {

        console.error(
            "Error previewing file:",
            error
        );

        return res.status(500).json({

            message:
                "Error previewing file",

            error:
                error.message

        });

    }

};


// ==========================================
// DELETE FILE
// ==========================================

export const deleteFile = async (req, res) => {

    try {

        const file = await File.findById(
            req.params.id
        );


        if (!file) {

            return res.status(404).json({

                message:
                    "File not found"

            });

        }


        const bucket = getBucket();


        // Delete actual file from GridFS
        try {

            await bucket.delete(
                file.gridFsId
            );

            console.log(
                "FILE DELETED FROM GRIDFS:",
                file.gridFsId
            );

        } catch (gridFsError) {

            console.error(
                "GridFS delete error:",
                gridFsError
            );

        }


        // Delete metadata from MongoDB
        await File.findByIdAndDelete(
            req.params.id
        );


        console.log(
            "FILE METADATA DELETED:",
            req.params.id
        );


        return res.status(200).json({

            message:
                "File deleted successfully"

        });

    } catch (error) {

        console.error(
            "Error deleting file:",
            error
        );

        return res.status(500).json({

            message:
                "Error deleting file",

            error:
                error.message

        });

    }

};