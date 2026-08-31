import { useRef, useState, useEffect } from 'react';
import {
    BrowserRouter,
    Routes,
    Route
} from 'react-router-dom';

import './App.css';

import {
    uploadFile,
    getFiles,
    deleteFile
} from './services/api';

import SharePage from './SharePage';


function Home() {

    const [files, setFiles] = useState([]);

    const [uploading, setUploading] =
        useState(false);

    const [copiedId, setCopiedId] =
        useState(null);

    const fileInputRef = useRef(null);


    useEffect(() => {

        loadFiles();

    }, []);


    const loadFiles = async () => {

        try {

            const data = await getFiles();

            setFiles(data);

        } catch (error) {

            console.error(
                "Error loading files:",
                error
            );

        }

    };


    const onUploadClick = () => {

        fileInputRef.current.click();

    };


    const onFileChange = async (event) => {

        const selectedFile =
            event.target.files[0];

        if (!selectedFile) {
            return;
        }


        const data = new FormData();

        data.append(
            "name",
            selectedFile.name
        );

        data.append(
            "file",
            selectedFile
        );


        try {

            setUploading(true);

            await uploadFile(data);

            await loadFiles();

        } catch (error) {

            console.error(
                "Upload failed:",
                error
            );

            alert("File upload failed.");

        } finally {

            setUploading(false);

            event.target.value = "";

        }

    };


    const copyShareLink = async (fileId) => {

        const shareLink =
            `${window.location.origin}/share/${fileId}`;


        try {

            await navigator.clipboard.writeText(
                shareLink
            );

            setCopiedId(fileId);


            setTimeout(() => {

                setCopiedId(null);

            }, 2000);

        } catch (error) {

            console.error(
                "Could not copy link:",
                error
            );

            alert(
                "Could not copy share link."
            );

        }

    };


    const handleDelete = async (fileId) => {

        const confirmed = window.confirm(
            "Are you sure you want to delete this file?"
        );


        if (!confirmed) {
            return;
        }


        try {

            await deleteFile(fileId);

            await loadFiles();

            alert(
                "File deleted successfully."
            );

        } catch (error) {

            console.error(
                "Delete failed:",
                error
            );

            alert(
                "Unable to delete file."
            );

        }

    };


    const formatSize = (bytes) => {

        if (bytes < 1024) {

            return `${bytes} B`;

        }


        if (bytes < 1024 * 1024) {

            return `${(
                bytes / 1024
            ).toFixed(2)} KB`;

        }


        return `${(
            bytes / (1024 * 1024)
        ).toFixed(2)} MB`;

    };


    const getFileIcon = (mimeType) => {

        if (mimeType?.startsWith("image/")) {
            return "🖼️";
        }

        if (
            mimeType ===
            "application/pdf"
        ) {
            return "📕";
        }

        if (mimeType?.includes("word")) {
            return "📘";
        }

        if (
            mimeType?.includes("spreadsheet") ||
            mimeType?.includes("excel")
        ) {
            return "📗";
        }

        if (mimeType?.startsWith("video/")) {
            return "🎬";
        }

        if (mimeType?.startsWith("audio/")) {
            return "🎵";
        }

        if (
            mimeType?.includes("zip") ||
            mimeType?.includes("compressed")
        ) {
            return "🗜️";
        }

        return "📄";

    };


    const canPreview = (mimeType) => {

        return (
            mimeType?.startsWith("image/") ||
            mimeType === "application/pdf"
        );

    };


    return (

        <div className="app">

            <header className="header">

                <div className="logo">

                    <span className="logo-icon">
                        ☁️
                    </span>

                    <span>
                        FileShare
                    </span>

                </div>


                <p className="tagline">
                    Simple. Fast. Secure.
                </p>

            </header>


            <main className="container">

                <section className="hero">

                    <h1>

                        Share your files
                        <br />

                        <span>
                            with anyone.
                        </span>

                    </h1>


                    <p>

                        Upload your files and share
                        them instantly with a simple link.

                    </p>


                    <button
                        className="upload-button"
                        onClick={onUploadClick}
                        disabled={uploading}
                    >

                        <span className="upload-icon">
                            ⬆
                        </span>


                        {uploading
                            ? "Uploading..."
                            : "Upload File"}

                    </button>


                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={onFileChange}
                        style={{
                            display: "none"
                        }}
                    />

                </section>


                <section className="files-section">

                    <div className="section-header">

                        <div>

                            <h2>
                                Your Files
                            </h2>


                            <p>

                                {files.length}{" "}

                                {files.length === 1
                                    ? "file"
                                    : "files"}{" "}
                                uploaded

                            </p>

                        </div>

                    </div>


                    {files.length === 0 ? (

                        <div className="empty-state">

                            <div className="empty-icon">
                                📂
                            </div>


                            <h3>
                                No files yet
                            </h3>


                            <p>
                                Upload your first file
                                to get started.
                            </p>

                        </div>

                    ) : (

                        <div className="file-list">

                            {files.map((file) => (

                                <div
                                    className="file-card"
                                    key={file._id}
                                >

                                    <div className="file-icon">

                                        {getFileIcon(
                                            file.mimeType
                                        )}

                                    </div>


                                    <div className="file-info">

                                        <h3>
                                            {file.originalName}
                                        </h3>


                                        <p>
                                            {formatSize(
                                                file.size
                                            )}
                                        </p>

                                    </div>


                                    <div className="file-actions">

                                        {/* PREVIEW */}

                                        {canPreview(
                                            file.mimeType
                                        ) && (

                                                <a
                                                    href={
                                                        `https://file-sharing-server-9k4m.onrender.com/preview/${file._id}`
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >

                                                    <button
                                                        className="action-button preview-button"
                                                    >
                                                        Preview
                                                    </button>

                                                </a>

                                            )}


                                        {/* DOWNLOAD */}

                                        <a
                                            href={
                                                `https://file-sharing-server-9k4m.onrender.com/download/${file._id}`
                                            }
                                        >

                                            <button
                                                className="action-button"
                                            >
                                                Download
                                            </button>

                                        </a>


                                        {/* SHARE */}

                                        <button
                                            className="action-button share-button"
                                            onClick={() =>
                                                copyShareLink(
                                                    file._id
                                                )
                                            }
                                        >

                                            {copiedId ===
                                                file._id
                                                ? "✓ Copied"
                                                : "Share"}

                                        </button>


                                        {/* DELETE */}

                                        <button
                                            className="action-button delete-button"
                                            onClick={() =>
                                                handleDelete(
                                                    file._id
                                                )
                                            }
                                        >

                                            Delete

                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>


            <footer>

                <p>
                    FileShare • MERN Stack Project
                </p>

            </footer>

        </div>

    );

}


function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/share/:id"
                    element={<SharePage />}
                />

            </Routes>

        </BrowserRouter>

    );

}


export default App;