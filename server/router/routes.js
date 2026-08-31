import express from 'express';

import {
    upload,
    uploadImage,
    getFiles,
    downloadFile,
    deleteFile,
    previewFile
} from '../controller/image_controller.js';


const router = express.Router();


// ==========================================
// TEST
// ==========================================

router.get('/test', (req, res) => {

    res.send('Router is working!');

});


// ==========================================
// UPLOAD
// ==========================================

router.post(
    '/upload',
    upload.single('file'),
    uploadImage
);


// ==========================================
// GET FILES
// ==========================================

router.get(
    '/files',
    getFiles
);


// ==========================================
// DOWNLOAD
// ==========================================

router.get(
    '/download/:id',
    downloadFile
);


// ==========================================
// SHARE
// ==========================================

router.get(
    '/share/:id',
    downloadFile
);


// ==========================================
// PREVIEW
// ==========================================

router.get(
    '/preview/:id',
    previewFile
);


// ==========================================
// DELETE
// ==========================================

router.delete(
    '/files/:id',
    deleteFile
);


export default router;