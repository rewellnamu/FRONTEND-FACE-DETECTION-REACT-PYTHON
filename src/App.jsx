import { useState } from "react";
import "./App.css";

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("recognize");
  const [studentName, setStudentName] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    setResult(null);
    
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  };

  const handleRecognize = async () => {
    if (!selectedFile) return alert("Please select a photo first!");

    const formData = new FormData();
    formData.append("image", selectedFile);

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/face/recognize", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data);
    } catch (error) {
      console.error(error);
      alert("Error uploading image");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!selectedFile) return alert("Please select a photo first!");
    if (!studentName.trim()) return alert("Please enter name!");

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("name", studentName.trim());

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/face/register", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setResult(data);
      
      if (data.message) {
        setStudentName("");
      }
    } catch (error) {
      console.error(error);
      alert("Error registering ");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    if (mode === "recognize") {
      handleRecognize();
    } else {
      handleRegister();
    }
  };

  const renderResults = () => {
    if (!result) {
      return (
        <div className="no-results">
          <span className="icon">🎯</span>
          <div>Results will appear here</div>
          <div style={{ fontSize: '0.9rem', marginTop: '0.5rem', opacity: 0.7 }}>
            Upload an image and click {mode === 'recognize' ? 'Recognize' : 'Register'} to get started
          </div>
        </div>
      );
    }

    // Success Messages
    if (result.message) {
      return (
        <div className="result-card success">
          <span className="result-icon">✅</span>
          <div className="result-title">Success!</div>
          <div style={{ fontSize: '1.1rem' }}>{result.message}</div>
        </div>
      );
    }
    
    // Recognition Results
    if (result.match !== undefined) {
      return (
        <div className={`result-card ${result.match ? 'success' : 'warning'}`}>
          <span className="result-icon">
            {result.match ? "✅" : "❓"}
          </span>
          {result.match ? (
            <div>
              <div className="result-title"> Identified!</div>
              <div className="result-name">{result.name}</div>
              {result.confidence && (
                <div className="result-confidence">
                  Confidence: {result.confidence}%
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="result-title">Unknown Face</div>
              <div style={{ fontSize: '1.1rem' }}>
                {result.message || "No matching face found"}
              </div>
            </div>
          )}
        </div>
      );
    }
    
    // Error Messages
    if (result.error) {
      return (
        <div className="result-card error">
          <span className="result-icon">❌</span>
          <div className="result-title">Error</div>
          <div style={{ fontSize: '1.1rem' }}>{result.error}</div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="app-container">
      <h1 className="app-title">
         Face Recognition System
      </h1>

      <div className="main-content">
        {/* Left Panel - Controls */}
        <div className="control-panel">
          {/* Mode Toggle */}
          <div className="mode-toggle">
            <button
              onClick={() => setMode("recognize")}
              className={`mode-button recognize ${mode === "recognize" ? "active" : ""}`}
            >
              🔍 Recognize
            </button>
            <button
              onClick={() => setMode("register")}
              className={`mode-button register ${mode === "register" ? "active" : ""}`}
            >
              📝 Register
            </button>
          </div>

          {/* Student Name Input */}
          {mode === "register" && (
            <div className="form-group">
              <label className="form-label"> Name</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter full name"
                className="form-input"
              />
            </div>
          )}

          {/* File Input */}
          <div className="form-group">
            <label className="form-label">Select Photo</label>
            <div className="file-input-wrapper">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="file-input"
                id="photo-upload"
              />
              <label 
                htmlFor="photo-upload" 
                className={`file-input-label ${selectedFile ? 'has-file' : ''}`}
              >
                <div className="file-input-content">
                  <span className="icon">
                    {selectedFile ? "✅" : "📷"}
                  </span>
                  <div className="text">
                    {selectedFile ? selectedFile.name : "Choose a photo"}
                  </div>
                  <div className="subtext">
                    {selectedFile ? "Click to change" : "Drag & drop or click to browse"}
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Image Preview */}
          {previewUrl && (
            <div className="image-preview">
              <img
                src={previewUrl}
                alt="Preview"
                className="preview-image"
              />
              <div className="preview-overlay">
                Preview
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={loading || !selectedFile || (mode === "register" && !studentName.trim())}
            className={`submit-button ${mode}`}
          >
            {loading && <div className="loading-spinner"></div>}
            {loading
              ? "Processing..."
              : mode === "recognize"
              ? "🔍 Recognize Face"
              : "📝 Register"}
          </button>
        </div>

        {/* Right Panel - Results */}
        <div className="results-panel">
          <div className="results-section">
            <h2 className="results-header">
              {mode === "recognize" ? "🎯 Recognition Results" : "📋 Registration Status"}
            </h2>
            <div className="results-content">
              {renderResults()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;