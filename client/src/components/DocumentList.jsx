import { FileText, Download, Trash2 } from 'lucide-react';

export default function DocumentList({ documents, onDelete, onDownload }) {

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (!documents || documents.length === 0) {
        return (
            <div className="card animate-fade-in">
                <div className="empty-state">
                    <FileText size={48} style={{ opacity: 0.2, marginBottom: '1rem', display: 'block', margin: '0 auto 1rem auto' }} />
                    <p>No documents uploaded yet.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="card animate-fade-in">
            <h2 style={{ marginBottom: '1rem', fontSize: '1.25rem', fontWeight: 600 }}>My Documents</h2>
            <ul className="file-list">
                {documents.map((doc) => (
                    <li key={doc.id} className="file-item">
                        <div className="file-info">
                            <div className="file-icon">
                                <FileText size={24} />
                            </div>
                            <div className="file-details">
                                <span className="file-name" title={doc.original_name}>{doc.original_name}</span>
                                <span className="file-meta">
                                    {formatSize(doc.size)} • {formatDate(doc.created_at)}
                                </span>
                            </div>
                        </div>
                        <div className="file-actions">
                            <button
                                onClick={() => onDownload(doc.id, doc.original_name)}
                                className="btn btn-ghost"
                                title="Download"
                            >
                                <Download size={18} />
                            </button>
                            <button
                                onClick={() => onDelete(doc.id)}
                                className="btn btn-danger"
                                title="Delete"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
