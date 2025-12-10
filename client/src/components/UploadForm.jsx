import { useState } from 'react';
import { Upload } from 'lucide-react';
import axios from 'axios';

export default function UploadForm({ onUploadSuccess }) {
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected && selected.type !== 'application/pdf') {
            setError('Only PDF files are allowed');
            setFile(null);
            e.target.value = null;
            return;
        }
        setError(null);
        setSuccessMsg(null);
        setFile(selected);
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return;

        setLoading(true);
        setSuccessMsg(null);
        const formData = new FormData();
        formData.append('file', file);

        try {
            await axios.post('http://localhost:3001/api/documents/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFile(null);
            e.target.reset();
            setSuccessMsg("Document uploaded successfully!");
            onUploadSuccess();
            // Clear success message after 3s
            setTimeout(() => setSuccessMsg(null), 3000);
        } catch (err) {
            console.error(err);
            setError('Upload failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card animate-fade-in">
            <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 600 }}>Upload Document</h2>
            <form onSubmit={handleUpload}>
                <div style={{ marginBottom: '1rem' }}>
                    <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileChange}
                        required
                    />
                </div>

                {error && <p style={{ color: 'var(--danger)', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}
                {successMsg && <p style={{ color: 'var(--primary)', fontSize: '0.875rem', marginBottom: '1rem' }}>{successMsg}</p>}

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={!file || loading}
                >
                    {loading ? 'Uploading...' : <><Upload size={18} /> Submit</>}
                </button>
            </form>
        </div>
    );
}
