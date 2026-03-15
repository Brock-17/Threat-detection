document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('fileInput');
    const dropZone = document.getElementById('dropZone');
    const fileNameDisplay = document.getElementById('fileName');
    const uploadForm = document.getElementById('uploadForm');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const btnText = document.querySelector('.btn-text');
    const scannerIcon = document.querySelector('.scanner-icon');
    
    const loadingOverlay = document.getElementById('loadingOverlay');
    const resultsSection = document.getElementById('resultsSection');
    const uploadSection = document.querySelector('.upload-section');
    
    // Result Elements
    const resultsBox = document.querySelector('.results-box');
    const statusIcon = document.getElementById('statusIcon');
    const statusTitle = document.getElementById('statusTitle');
    const threatTypeContainer = document.getElementById('threatTypeContainer');
    const threatTypeBadge = document.getElementById('threatTypeBadge');
    const reportText = document.getElementById('reportText');
    const codeComparison = document.getElementById('codeComparison');
    const originalCode = document.getElementById('originalCode');
    const rewrittenCode = document.getElementById('rewrittenCode');
    const resetBtn = document.getElementById('resetBtn');

    // Drag & Drop Interactions
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });

    function highlight(e) {
        dropZone.classList.add('active-drop');
    }

    function unhighlight(e) {
        dropZone.classList.remove('active-drop');
    }

    dropZone.addEventListener('drop', handleDrop, false);

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;

        if (files.length > 0) {
            fileInput.files = files;
            updateFileName();
        }
    }

    fileInput.addEventListener('change', updateFileName);

    function updateFileName() {
        if (fileInput.files.length > 0) {
            const name = fileInput.files[0].name;
            fileNameDisplay.textContent = name;
            fileNameDisplay.style.display = 'block';
            analyzeBtn.disabled = false;
        } else {
            fileNameDisplay.style.display = 'none';
            analyzeBtn.disabled = true;
        }
    }

    // Form Submission
    uploadForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (fileInput.files.length === 0) {
            alert("Please select a file first.");
            return;
        }

        const formData = new FormData();
        formData.append('file', fileInput.files[0]);

        // Show loading state
        btnText.textContent = "ANALYZING...";
        scannerIcon.style.display = "inline-block";
        analyzeBtn.disabled = true;
        
        setTimeout(() => {
            loadingOverlay.style.display = "flex";
        }, 500);

        try {
            const response = await fetch('/analyze', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            // Simulate minimum loading time for cool effect
            setTimeout(() => {
                loadingOverlay.style.display = "none";
                showResults(data);
            }, 2500);

        } catch (error) {
            console.error('Error:', error);
            alert("An error occurred during analysis.");
            
            loadingOverlay.style.display = "none";
            btnText.textContent = "INITIATE SCAN";
            scannerIcon.style.display = "none";
            analyzeBtn.disabled = false;
        }
    });

    function showResults(data) {
        uploadSection.style.display = "none";
        resultsSection.style.display = "block";
        
        // Reset classes
        resultsBox.className = "cyber-box results-box";
        
        if (data.status === "MALICIOUS") {
            resultsBox.classList.add("status-malicious");
            statusIcon.className = "fa-solid fa-triangle-exclamation";
            statusTitle.textContent = "THREAT DETECTED & NEUTRALIZED";
            
            threatTypeContainer.style.display = "block";
            threatTypeBadge.textContent = "TYPE: " + data.type;
            
            reportText.textContent = data.report;
            
            originalCode.textContent = data.original_code;
            rewrittenCode.textContent = data.rewritten_code;
            codeComparison.style.display = "grid";
            
        } else if (data.status === "SAFE") {
            resultsBox.classList.add("status-safe");
            statusIcon.className = "fa-solid fa-shield-check";
            statusTitle.textContent = "SYSTEM SECURE: FILE SAFE";
            
            threatTypeContainer.style.display = "none";
            reportText.textContent = data.report || "Comprehensive scan indicates no malicious patterns, zero-day signatures, or unauthorized behaviors. The uploaded code is benign and safe for execution.";
            codeComparison.style.display = "none";
            
        } else {
            // Error case
            statusTitle.textContent = "ANALYSIS ERROR";
            threatTypeContainer.style.display = "none";
            reportText.textContent = data.error || "An unknown error occurred.";
            codeComparison.style.display = "none";
        }
    }

    // Reset Flow
    resetBtn.addEventListener('click', () => {
        uploadForm.reset();
        fileNameDisplay.style.display = "none";
        btnText.textContent = "INITIATE SCAN";
        scannerIcon.style.display = "none";
        analyzeBtn.disabled = false;
        
        resultsSection.style.display = "none";
        uploadSection.style.display = "block";
    });
});
