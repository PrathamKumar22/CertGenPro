import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import Papa from 'papaparse';
import './App.css';

function App() {
  // Certificate Content States
  const [names, setNames] = useState(['Pratham P Kumar']);
  const [orgName, setOrgName] = useState('GLOBAL ACADEMY OF TECH');
  const [certTitle, setCertTitle] = useState('CERTIFICATE');
  const [certSubtitle, setCertSubtitle] = useState('OF APPRECIATION');
  const [description, setDescription] = useState('For outstanding performance and dedication displayed during the 2026 Web Development Bootcamp.');
  const [directorName, setDirectorName] = useState('K Kavyashree Karanth');
  const [directorSig, setDirectorSig] = useState(null);
  const [issueDate, setIssueDate] = useState('2026-03-10');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const certificateRef = useRef(null);

  // Updates the first name in the array (for manual typing)
  const handleManualNameChange = (newName) => {
    const updatedNames = [...names];
    updatedNames[0] = newName;
    setNames(updatedNames);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      complete: (results) => {
        const importedNames = results.data
          .flat()
          .map(n => n.trim())
          .filter(n => n !== "" && n !== undefined);
        
        if (importedNames.length > 0) {
          setNames(importedNames);
        }
      },
    });
  };

  const handleSigUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setDirectorSig(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const downloadAll = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    
    const pdf = new jsPDF('l', 'mm', 'a4');
    const container = document.querySelector('.preview-container');
    const originalTransform = container.style.transform;
    
    container.style.transform = 'scale(1)'; 

    try {
      for (let i = 0; i < names.length; i++) {
        const nameElement = document.getElementById('cert-name');
        if (nameElement) nameElement.innerText = names[i];
        
        const canvas = await html2canvas(certificateRef.current, { 
          scale: 3, 
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false
        });
        
        const imgData = canvas.toDataURL('image/png');
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);
      }

      pdf.save(`certificates_${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("There was an error generating the certificates.");
    } finally {
      container.style.transform = originalTransform;
      setIsGenerating(false);
      const nameElement = document.getElementById('cert-name');
      if (nameElement) nameElement.innerText = names[0];
    }
  };

  return (
    <div className="App">
      {/* 🛠 ADMIN CONTROL PANEL */}
      <div className="admin-sidebar">
        <h2 className="logo">CertGen<span>Pro</span></h2>
        
        <div className="scroll-area">
          {/* RE-ADDED INDIVIDUAL NAME SECTION */}
          <div className="input-section">
            <label>Recipient Name</label>
            <input 
              type="text" 
              value={names[0]} 
              onChange={(e) => handleManualNameChange(e.target.value)} 
              placeholder="Enter name" 
            />
          </div>

          <div className="input-section">
            <label>Institution Details</label>
            <input type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="College Name" />
            <input type="text" value={certTitle} onChange={(e) => setCertTitle(e.target.value)} placeholder="Main Title" />
            <input type="text" value={certSubtitle} onChange={(e) => setCertSubtitle(e.target.value)} placeholder="Subtitle" />
          </div>

          <div className="input-section">
            <label>Recipient Message</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="3" />
          </div>

          <div className="input-section">
            <label>Authority & Date</label>
            <input type="text" value={directorName} onChange={(e) => setDirectorName(e.target.value)} placeholder="Director Name" />
            <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
          </div>

          <div className="input-section">
            <label>Uploads</label>
            <div className="file-input">
              <span>CSV Names:</span>
              <input type="file" accept=".csv" onChange={handleFileUpload} />
            </div>
            <div className="file-input">
              <span>Signature:</span>
              <input type="file" accept="image/*" onChange={handleSigUpload} />
            </div>
          </div>
        </div>

        <button className="btn-download" onClick={downloadAll} disabled={isGenerating}>
          {isGenerating ? '⌛ Generating...' : `Export ${names.length} PDF(s)`}
        </button>
      </div>

      {/* 🖼 LIVE PREVIEW AREA */}
      <div className="main-viewport">
        <div className="preview-container">
          <div className="cert-card" ref={certificateRef}>
            <div className="cert-border">
              <div className="inner-border">
                <div className="cert-content">
                  <p className="org-name">{orgName}</p>
                  <div className="decoration">✦ ✧ ✦</div>
                  
                  <h2 className="title">{certTitle}</h2>
                  <p className="subtitle">{certSubtitle}</p>
                  
                  <div className="present-text">THIS IS PROUDLY PRESENTED TO</div>
                  <h1 id="cert-name" className="name">{names[0]}</h1>
                  
                  <div className="gold-divider"></div>
                  
                  <p className="description">{description}</p>
                  
                  <div className="signature-section">
                    <div className="sig-block">
                      <div className="sig-space">
                        {directorSig && <img src={directorSig} alt="signature" className="sig-img" />}
                      </div>
                      <p className="sig-name">{directorName}</p>
                      <span className="sig-label">Director</span>
                    </div>
                    
                    <div className="sig-block">
                      <div className="sig-space"></div>
                      <p className="sig-name">{issueDate}</p>
                      <span className="sig-label">Date Issued</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;