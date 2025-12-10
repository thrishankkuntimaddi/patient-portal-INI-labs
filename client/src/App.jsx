import { useState, useEffect } from 'react';
import axios from 'axios';
import UploadForm from './components/UploadForm';
import DocumentList from './components/DocumentList';
import { Activity } from 'lucide-react';

function App() {
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState(null);

  const fetchDocuments = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/documents');
      setDocuments(res.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch documents. Is the backend running?');
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      await axios.delete(`http://localhost:3001/api/documents/${id}`);
      fetchDocuments();
    } catch (err) {
      console.error(err);
      alert('Failed to delete document');
    }
  };

  const handleDownload = async (id, filename) => {
    try {
      const response = await axios.get(`http://localhost:3001/api/documents/${id}`, {
        responseType: 'blob',
      });

      // Create a link to download the blob
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Failed to download document');
    }
  };

  return (
    <div className="container">
      <header style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <div style={{ padding: '0.5rem', background: 'var(--primary)', borderRadius: 'var(--radius)', color: 'white', display: 'flex' }}>
          <Activity size={24} />
        </div>
        <h1 style={{ marginBottom: 0 }}>Patient Portal</h1>
      </header>

      {error && (
        <div style={{
          background: '#fee2e2',
          border: '1px solid #fecaca',
          color: '#b91c1c',
          padding: '1rem',
          borderRadius: 'var(--radius)',
          marginBottom: '1.5rem'
        }}>
          {error}
        </div>
      )}

      <UploadForm onUploadSuccess={fetchDocuments} />

      <DocumentList
        documents={documents}
        onDelete={handleDelete}
        onDownload={handleDownload}
      />
    </div>
  );
}

export default App;
