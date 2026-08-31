import multer from 'multer';
import fs from 'fs';
import path from 'path';
import File from '../models/file.js';


// ==========================================
// MULTER STORAGE
// ==========================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }

});


export const upload = multer({
    storage: storage
});


// ==========================================
// UPLOAD FILE
// ==========================================

export const uploadImage = async (req, res) => {

    try {

        console.log("UPLOAD CONTROLLER HIT");
        console.log("FILE:", req.file);

        if (!req.file) {

            return res.status(400).json({
                message: "No file uploaded"
            });

        }

        const file = await File.create({

            filename: req.file.filename,

            originalName: req.file.originalname,

            path: req.file.path,

            size: req.file.size,

            mimeType: req.file.mimetype

        });

        console.log("FILE SAVED TO MONGODB:", file);

        return res.status(201).json({

            message: "File uploaded successfully",

            file: file

        });

    } catch (error) {

        console.error(
            "Error saving file:",
            error
        );

        return res.status(500).json({

            message: "Error saving file information",

            error: error.message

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
            .sort({ createdAt: -1 });

        res.status(200).json(files);

    } catch (error) {

        console.error(
            "Error while getting files:",
            error
        );

        res.status(500).json({

            message: "Error while getting files"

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

                message: "File not found"

            });

        }

        res.download(
            file.path,
            file.originalName
        );

    } catch (error) {

        console.error(
            "Error downloading file:",
            error
        );

        res.status(500).json({

            message: "Error downloading file"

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

                message: "File not found"

            });

        }


        // Only allow browser-previewable files

        const previewableTypes = [

            'image/jpeg',
            'image/png',
            'image/gif',
            'image/webp',
            'application/pdf'

        ];


        if (!previewableTypes.includes(
            file.mimeType
        )) {

            return res.status(400).json({

                message:
                    "Preview is not available for this file type"

            });

        }


        const filePath = path.resolve(
            file.path
        );


        if (!fs.existsSync(filePath)) {

            return res.status(404).json({

                message:
                    "Physical file not found"

            });

        }


        res.setHeader(
            'Content-Type',
            file.mimeType
        );


        // Tell browser to display instead of download

        res.setHeader(
            'Content-Disposition',
            'inline'
        );


        res.sendFile(filePath);

    } catch (error) {

        console.error(
            "Error previewing file:",
            error
        );

        res.status(500).json({

            message:
                "Error previewing file"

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

                message: "File not found"

            });

        }


        const filePath = path.resolve(
            file.path
        );


        if (fs.existsSync(filePath)) {

            fs.unlinkSync(filePath);

            console.log(
                "Physical file deleted:",
                filePath
            );

        }


        await File.findByIdAndDelete(
            req.params.id
        );


        console.log(
            "File deleted from MongoDB:",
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

            error: error.message

        });

    }

};