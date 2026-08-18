import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getSessionHistory } from "../services/api";

const SESSION_KEY = "legal_aid_session_id";

export default function LibraryPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      const sessionId = localStorage.getItem(SESSION_KEY);
      if (!sessionId) {
        setLoading(false);
        return;
      }
      try {
        const data = await getSessionHistory(sessionId);
        // Assuming data is an array of jobs/documents or data.history
        const history = Array.isArray(data) ? data : data.history || [];
        setDocuments(history);
      } catch (err) {
        console.error("Failed to load history:", err);
        setError("Failed to load library.");
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-headline-lg text-headline-lg mb-6 text-on-background">Document Library</h1>

      {loading ? (
        <div className="flex justify-center py-12">
          <svg className="w-8 h-8 animate-spin text-primary" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
        </div>
      ) : error ? (
        <div className="bg-error-container text-on-error-container p-4 rounded-xl">
          {error}
        </div>
      ) : documents.length === 0 ? (
        <div className="text-center py-12 bg-surface rounded-xl soft-shadow border border-surface-container-highest">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-2">folder_open</span>
          <p className="font-body-md text-body-md text-on-surface-variant">No documents found.</p>
          <Link to="/" className="mt-4 inline-block text-primary font-label-lg hover:underline">
            Upload a document
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc, i) => (
            <Link key={i} to={`/summary/${doc.job_id || doc.id}`} className="bg-surface p-5 rounded-[16px] soft-shadow border border-surface-container-highest hover-lift flex flex-col justify-between min-h-[140px]">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>
                  <h2 className="font-label-lg text-label-lg text-on-surface truncate font-bold">{doc.filename || `Document ${i + 1}`}</h2>
                </div>
                <p className="font-label-sm text-label-sm text-on-surface-variant">
                  {doc.language === 'en' ? 'English' : doc.language === 'hi' ? 'Hindi' : 'Marathi'}
                </p>
              </div>
              <div className="mt-4 text-right">
                <span className="font-label-sm text-label-sm text-secondary hover:underline flex items-center justify-end gap-1">
                  View Summary
                  <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}



