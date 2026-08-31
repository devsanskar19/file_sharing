import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
    filename: {
        type: String,
        required: true
    },

    originalName: {
        type: String,
        required: true
    },

    gridFsId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    size: {
        type: Number,
        required: true
    },

    mimeType: {
        type: String,
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

const File = mongoose.model('File', fileSchema);

export default File;