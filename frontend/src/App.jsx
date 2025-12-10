

import React, { useEffect, useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:4000";

function App() {
  const [file, setFile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [loadingDocs, setLoadingDocs] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchDocuments = async () => {
    try {
      setLoadingDocs(true);
      const res = await axios.get(`${API_BASE}/documents`);
      setDocuments(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load documents");
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0] || null);
    setMessage("");
    setError("");
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!file) {
      setError("Please select a PDF file to upload");
      return;
    }

    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      setError("Only PDF files are allowed");
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await axios.post(`${API_BASE}/documents/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setMessage(res.data.message || "File uploaded successfully");
      setFile(null);
      // Clear file input
      e.target.reset?.();
      await fetchDocuments();
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.error || "Failed to upload file";
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = (id) => {
    window.open(`${API_BASE}/documents/${id}`, "_blank");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      setDeletingId(id);
      setMessage("");
      setError("");
      const res = await axios.delete(`${API_BASE}/documents/${id}`);
      setMessage(res.data.message || "Document deleted");
      await fetchDocuments();
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.error || "Failed to delete document";
      setError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <header className="header">
          <div>
            <h1>Patient Document Portal</h1>
            <p className="subtitle">
              Upload, view, download, and manage your medical PDFs.
            </p>
          </div>
        </header>

        <section className="section">
          <h2 className="section-title">Upload Document</h2>
          <form onSubmit={handleUpload} className="upload-form">
            <label className="file-label">
              <span>Select PDF</span>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
              />
            </label>
            <button
              type="submit"
              className="primary-button"
              disabled={uploading}
            >
              {uploading ? (
                <>
                  <span className="spinner small" /> Uploading...
                </>
              ) : (
                "Upload"
              )}
            </button>
          </form>

          {file && (
            <p className="selected-file">
              Selected file: <strong>{file.name}</strong>
            </p>
          )}

          {message && <div className="message success">{message}</div>}
          {error && <div className="message error">{error}</div>}
        </section>

        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Uploaded Documents</h2>
            {loadingDocs && (
              <div className="inline-loading">
                <span className="spinner small" /> Loading...
              </div>
            )}
          </div>

          {!loadingDocs && documents.length === 0 && (
            <p className="empty-state">No documents uploaded yet.</p>
          )}

          {!loadingDocs && documents.length > 0 && (
            <div className="table-wrapper">
              <table className="docs-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Filename</th>
                    <th>Size (KB)</th>
                    <th>Uploaded At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id}>
                      <td>{doc.id}</td>
                      <td className="filename-cell">{doc.filename}</td>
                      <td>{(doc.filesize / 1024).toFixed(2)}</td>
                      <td>
                        {new Date(doc.created_at).toLocaleString(undefined, {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td>
                        <button
                          onClick={() => handleDownload(doc.id)}
                          className="secondary-button"
                        >
                          Download
                        </button>
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="danger-button"
                          disabled={deletingId === doc.id}
                        >
                          {deletingId === doc.id ? (
                            <>
                              <span className="spinner tiny" /> Deleting...
                            </>
                          ) : (
                            "Delete"
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
