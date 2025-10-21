// DOM Elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const previewSection = document.getElementById('previewSection');
const imagePreview = document.getElementById('imagePreview');
const changeImageBtn = document.getElementById('changeImageBtn');
const solveBtn = document.getElementById('solveBtn');
const loadingSection = document.getElementById('loadingSection');
const solutionSection = document.getElementById('solutionSection');
const solutionContent = document.getElementById('solutionContent');
const newProblemBtn = document.getElementById('newProblemBtn');
const errorSection = document.getElementById('errorSection');
const errorMessage = document.getElementById('errorMessage');
const tryAgainBtn = document.getElementById('tryAgainBtn');

let selectedFile = null;

// Click to upload
uploadArea.addEventListener('click', () => {
    fileInput.click();
});

// Drag and drop functionality
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
});

// File input change
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

// Handle file selection
function handleFile(file) {
    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        showError('Invalid file type. Please upload a PNG, JPG, JPEG, GIF, or WEBP image.');
        return;
    }

    // Validate file size (16MB)
    if (file.size > 16 * 1024 * 1024) {
        showError('File is too large. Maximum size is 16MB.');
        return;
    }

    selectedFile = file;

    // Preview the image
    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        showSection('preview');
    };
    reader.readAsDataURL(file);
}

// Change image button
changeImageBtn.addEventListener('click', () => {
    selectedFile = null;
    fileInput.value = '';
    showSection('upload');
});

// Solve button
solveBtn.addEventListener('click', async () => {
    if (!selectedFile) {
        showError('Please select an image first.');
        return;
    }

    showSection('loading');

    try {
        const formData = new FormData();
        formData.append('image', selectedFile);

        const response = await fetch('/solve', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok && data.success) {
            solutionContent.textContent = data.solution;
            showSection('solution');
        } else {
            showError(data.error || 'Failed to solve the problem. Please try again.');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Network error. Please check your connection and try again.');
    }
});

// New problem button
newProblemBtn.addEventListener('click', () => {
    selectedFile = null;
    fileInput.value = '';
    showSection('upload');
});

// Try again button
tryAgainBtn.addEventListener('click', () => {
    showSection('upload');
});

// Show section helper
function showSection(section) {
    // Hide all sections
    uploadArea.style.display = 'none';
    previewSection.style.display = 'none';
    loadingSection.style.display = 'none';
    solutionSection.style.display = 'none';
    errorSection.style.display = 'none';

    // Show the requested section
    switch (section) {
        case 'upload':
            uploadArea.style.display = 'block';
            break;
        case 'preview':
            previewSection.style.display = 'block';
            break;
        case 'loading':
            loadingSection.style.display = 'block';
            break;
        case 'solution':
            solutionSection.style.display = 'block';
            break;
        case 'error':
            errorSection.style.display = 'block';
            break;
    }
}

// Show error helper
function showError(message) {
    errorMessage.textContent = message;
    showSection('error');
}

// Check API health on load
window.addEventListener('load', async () => {
    try {
        const response = await fetch('/health');
        const data = await response.json();

        if (!data.api_configured) {
            console.warn('API key not configured. Please set ANTHROPIC_API_KEY in .env file.');
        }
    } catch (error) {
        console.error('Health check failed:', error);
    }
});
