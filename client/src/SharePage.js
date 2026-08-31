import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import './SharePage.css';


function SharePage() {

    const { id } = useParams();

    const [file, setFile] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState('');


    // ==========================================
    // GET SHARED FILE
    // ==========================================

    useEffect(() => {

        const getFile = async () => {

            try {

                setLoading(true);

                const response = await fetch(
                    'https://file-sharing-server-9k4m.onrender.com/files'
                );


                if (!response.ok) {

                    throw new Error(
                        'Failed to fetch files'
                    );

                }


                const files = await response.json();


                const selectedFile = files.find(
                    (item) => item._id === id
                );


                if (!selectedFile) {

                    setError(
                        'File not found or has been deleted.'
                    );

                    return;

                }


                setFile(selectedFile);


            } catch (error) {

                console.error(
                    'Error loading shared file:',
                    error
                );

                setError(
                    'Unable to load the file.'
                );


            } finally {

                setLoading(false);

            }

        };


        getFile();

    }, [id]);


    // ==========================================
    // FORMAT FILE SIZE
    // ==========================================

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


    // ==========================================
    // GET FILE ICON
    // ==========================================

    const getFileIcon = (mimeType) => {

        if (mimeType?.startsWith('image/')) {

            return '🖼️';

        }


        if (mimeType === 'application/pdf') {

            return '📕';

        }


        if (mimeType?.includes('word')) {

            return '📘';

        }


        if (
            mimeType?.includes('excel') ||
            mimeType?.includes('spreadsheet')
        ) {

            return '📗';

        }


        if (mimeType?.startsWith('video/')) {

            return '🎬';

        }


        if (mimeType?.startsWith('audio/')) {

            return '🎵';

        }


        if (
            mimeType?.includes('zip') ||
            mimeType?.includes('compressed')
        ) {

            return '🗜️';

        }


        return '📄';

    };


    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {

        return (

            <div className="share-page">

                <div className="share-card">

                    <div className="share-logo">

                        <span>
                            ☁️
                        </span>

                        FileShare

                    </div>


                    <div className="share-loader">

                        Loading file...

                    </div>

                </div>

            </div>

        );

    }


    // ==========================================
    // ERROR
    // ==========================================

    if (error) {

        return (

            <div className="share-page">

                <div className="share-card">

                    <div className="share-logo">

                        <span>
                            ☁️
                        </span>

                        FileShare

                    </div>


                    <div className="share-error-icon">

                        ⚠️

                    </div>


                    <h1>
                        File unavailable
                    </h1>


                    <p className="share-description">

                        {error}

                    </p>


                    <a
                        href="/"
                        className="back-button"
                    >

                        Go to FileShare

                    </a>

                </div>

            </div>

        );

    }


    // ==========================================
    // SHARED FILE PAGE
    // ==========================================

    return (

        <div className="share-page">

            <div className="share-card">

                {/* LOGO */}

                <div className="share-logo">

                    <span>
                        ☁️
                    </span>

                    FileShare

                </div>


                {/* FILE ICON */}

                <div className="shared-file-icon">

                    {getFileIcon(
                        file.mimeType
                    )}

                </div>


                {/* TITLE */}

                <h1>
                    File Ready
                </h1>


                <p className="share-description">

                    Someone has shared this file
                    with you.

                </p>


                {/* FILE INFORMATION */}

                <div className="shared-file-info">

                    <h2>
                        {file.originalName}
                    </h2>


                    <div className="file-details">

                        <span>

                            {formatSize(
                                file.size
                            )}

                        </span>


                        <span>
                            {file.mimeType}
                        </span>

                    </div>

                </div>


                {/* DOWNLOAD BUTTON */}

                <a
                    href={
                        `https://file-sharing-server-9k4m.onrender.com/download/${file._id}`
                    }
                    className="download-button"
                >

                    ⬇ Download File

                </a>


                {/* BACK */}

                <a
                    href="/"
                    className="back-link"
                >

                    ← Back to FileShare

                </a>

            </div>

        </div>

    );

}


export default SharePage;