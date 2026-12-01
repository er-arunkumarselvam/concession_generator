/**
 * Railway Medical Concession Certificate Generator
 * Main Application Logic - Enhanced with Dual Mode Support
 */

// Application State
const AppState = {
    currentMode: 'create', // 'create' or 'upload'
    formData: {},
    isGenerating: false,
    uploadedPDFData: null
};

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    initializeDateField();
    attachEventListeners();
    initializeModeSwitcher();
    syncRadioSelectionState();
});

/**
 * Initialize date field with today's date in dd-mm-yyyy format
 */
function initializeDateField() {
    const dateField = document.getElementById('date');
    if (dateField && !dateField.value) {
        // Set default date to today for the date picker (requires YYYY-MM-DD)
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        dateField.value = `${year}-${month}-${day}`;
    }
}

/**
 * Initialize mode switcher tabs
 */
function initializeModeSwitcher() {
    const createTab = document.getElementById('createModeTab');
    const uploadTab = document.getElementById('uploadModeTab');

    createTab.addEventListener('click', () => switchMode('create'));
    uploadTab.addEventListener('click', () => switchMode('upload'));
}

/**
 * Switch between Create and Upload modes
 */
function switchMode(mode) {
    AppState.currentMode = mode;

    const createTab = document.getElementById('createModeTab');
    const uploadTab = document.getElementById('uploadModeTab');
    const uploadSection = document.getElementById('uploadSection');
    const form = document.getElementById('certificateForm');

    if (mode === 'create') {
        // Create mode: Hide upload, show form
        createTab.classList.add('active');
        createTab.setAttribute('aria-selected', 'true');
        uploadTab.classList.remove('active');
        uploadTab.setAttribute('aria-selected', 'false');
        uploadSection.classList.add('hidden');
        form.classList.remove('hidden');
    } else {
        // Upload mode: Show upload, hide form initially
        createTab.classList.remove('active');
        createTab.setAttribute('aria-selected', 'false');
        uploadTab.classList.add('active');
        uploadTab.setAttribute('aria-selected', 'true');
        uploadSection.classList.remove('hidden');
        form.classList.remove('hidden'); // Keep form visible for editing extracted data
    }

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Attach event listeners to form elements and controls
 */
function attachEventListeners() {
    const form = document.getElementById('certificateForm');
    const clearBtn = document.getElementById('clearBtn');
    const browseBtn = document.getElementById('browseBtn');
    const pdfFileInput = document.getElementById('pdfFileInput');
    const uploadArea = document.getElementById('uploadArea');

    // Form submission
    form.addEventListener('submit', handleFormSubmit);

    // Clear form button
    clearBtn.addEventListener('click', clearForm);

    // PDF upload handlers
    browseBtn.addEventListener('click', () => pdfFileInput.click());
    pdfFileInput.addEventListener('change', handleFileUpload);

    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleFileDrop);

    // Real-time validation
    const inputs = form.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => clearFieldError(input));
        input.addEventListener('change', () => {
            clearFieldError(input);
            if (input.type === 'radio') {
                syncRadioSelectionState();
            }
        });
    });
}

/**
 * Handle drag over event
 */
function handleDragOver(event) {
    event.preventDefault();
    event.currentTarget.classList.add('dragover');
}

/**
 * Handle drag leave event
 */
function handleDragLeave(event) {
    event.currentTarget.classList.remove('dragover');
}

/**
 * Handle file drop event
 */
function handleFileDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');

    const files = event.dataTransfer.files;
    if (files.length > 0) {
        processUploadedFile(files[0]);
    }
}

/**
 * Handle file upload from input
 */
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        processUploadedFile(file);
    }
}

/**
 * Process uploaded PDF file
 */
async function processUploadedFile(file) {
    // Validate file type
    if (!file.name.toLowerCase().endsWith('.pdf')) {
        Notifications.error('Please upload a PDF file');
        return;
    }

    // Show progress
    const uploadArea = document.getElementById('uploadArea');
    const uploadProgress = document.getElementById('uploadProgress');
    const uploadSuccess = document.getElementById('uploadSuccess');
    const progressFill = document.getElementById('progressFill');

    uploadArea.classList.add('hidden');
    uploadProgress.classList.remove('hidden');
    progressFill.style.width = '0%';

    try {
        // Animate progress
        progressFill.style.width = '30%';

        // Parse PDF
        const extractedData = await PDFParser.parse(file);
        progressFill.style.width = '70%';

        // Validate and clean data
        const validatedData = PDFParser.validate(extractedData);
        progressFill.style.width = '100%';

        // Store in state
        AppState.uploadedPDFData = validatedData;

        // Wait a bit for animation
        await new Promise(resolve => setTimeout(resolve, 500));

        // Show success message
        uploadProgress.classList.add('hidden');
        uploadSuccess.classList.remove('hidden');

        // Fill form with extracted data
        fillFormWithData(validatedData);

        Notifications.success('PDF data extracted successfully! Review and edit the form below.');

    } catch (error) {
        console.error('PDF upload error:', error);
        uploadProgress.classList.add('hidden');
        uploadArea.classList.remove('hidden');
        Notifications.error(error.message || 'Failed to extract data from PDF. Please try again or fill the form manually.');
    }
}

/**
 * Fill form with extracted data
 */
function fillFormWithData(data) {
    // Debug logging
    console.log('fillFormWithData called with:', data);
    console.log('Data keys:', Object.keys(data));
    console.log('Number of fields to fill:', Object.keys(data).length);

    // Journey type
    if (data.journeyType) {
        const journeyRadio = document.querySelector(`input[name="journeyType"][value="${data.journeyType}"]`);
        if (journeyRadio) journeyRadio.checked = true;
    }

    // Text inputs
    const fieldMapping = {
        patientName: 'patientName',
        fatherName: 'fatherName',
        ncNumber: 'ncNumber',
        age: 'age',
        hospitalName: 'hospitalName',
        stationName: 'stationName',
        fromStation: 'fromStation',
        toStation: 'toStation',
        place: 'place',
        date: 'date'
    };

    Object.keys(fieldMapping).forEach(key => {
        if (data[key]) {
            const field = document.getElementById(fieldMapping[key]);
            if (field) {
                if (key === 'date' && field.type === 'date') {
                    // Convert DD-MM-YYYY (PDF) to YYYY-MM-DD (Picker)
                    field.value = formatDateForPicker(data[key]);
                } else {
                    field.value = data[key];
                }
            }
        }
    });

    /**
     * Convert DD-MM-YYYY to YYYY-MM-DD for native date picker
     */
    function formatDateForPicker(dateStr) {
        if (!dateStr) return '';
        const parts = dateStr.split('-');
        if (parts.length !== 3) return dateStr;
        // dateStr is DD-MM-YYYY from PDF
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }

    // Dropdowns
    if (data.gender) {
        const genderField = document.getElementById('gender');
        if (genderField) genderField.value = data.gender;
    }

    if (data.diseaseType) {
        const diseaseField = document.getElementById('diseaseType');
        if (diseaseField) diseaseField.value = data.diseaseType;
    }

    if (data.railwayZone) {
        const zoneField = document.getElementById('railwayZone');
        if (zoneField) zoneField.value = data.railwayZone;
    }

    // Attender
    if (data.attender) {
        const attenderRadio = document.querySelector(`input[name="attender"][value="${data.attender}"]`);
        if (attenderRadio) attenderRadio.checked = true;
    }

    // Clear stale validation errors on pre-filled fields and sync radio state
    const form = document.getElementById('certificateForm');
    if (form) {
        form.querySelectorAll('input, select').forEach(field => clearFieldError(field));
    }
    syncRadioSelectionState();

    Notifications.info('Form pre-filled with extracted data. Please review and make any necessary corrections.');
}

/**
 * Sync selected styling class on radio button labels
 */
function syncRadioSelectionState() {
    document.querySelectorAll('.radio-label').forEach(label => {
        const radio = label.querySelector('input[type="radio"]');
        if (radio) {
            label.classList.toggle('is-selected', radio.checked);
        }
    });
}

/**
 * Clear form
 */
function clearForm() {
    const form = document.getElementById('certificateForm');
    form.reset();

    // Reset to default date
    initializeDateField();

    // Clear all error messages and invalid states
    const errorMessages = form.querySelectorAll('.error-message');
    errorMessages.forEach(el => el.textContent = '');
    form.querySelectorAll('.error, [aria-invalid="true"]').forEach(el => {
        el.classList.remove('error');
        el.removeAttribute('aria-invalid');
    });
    syncRadioSelectionState();

    // Reset upload section if in upload mode
    if (AppState.currentMode === 'upload') {
        const uploadArea = document.getElementById('uploadArea');
        const uploadProgress = document.getElementById('uploadProgress');
        const uploadSuccess = document.getElementById('uploadSuccess');

        uploadProgress.classList.add('hidden');
        uploadSuccess.classList.add('hidden');
        uploadArea.classList.remove('hidden');

        AppState.uploadedPDFData = null;
    }

    Notifications.info('Form cleared successfully');

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Handle form submission
 */
async function handleFormSubmit(event) {
    event.preventDefault();

    // Validate all fields
    if (!validateForm()) {
        Notifications.warning('Please fix validation errors before generating the certificate');
        return;
    }

    // Collect form data
    collectFormData();

    // Generate PDF
    await generatePDF();
}

/**
 * Validate entire form
 */
function validateForm() {
    const form = document.getElementById('certificateForm');
    const inputs = form.querySelectorAll('input[required], select[required]');
    let isValid = true;
    let firstInvalidField = null;

    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
            if (!firstInvalidField) {
                firstInvalidField = input;
            }
        }
    });

    if (firstInvalidField) {
        firstInvalidField.focus({ preventScroll: true });
        firstInvalidField.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return isValid;
}

/**
 * Validate individual field
 */
function validateField(field) {
    const fieldName = field.name;
    const value = field.value.trim();

    // Clear previous error
    clearFieldError(field);

    // Required field validation
    if (field.hasAttribute('required') && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }

    // Specific validations
    switch (fieldName) {
        case 'age':
            const age = parseInt(value);
            if (isNaN(age) || age < 1 || age > 120) {
                showFieldError(field, 'Please enter a valid age between 1 and 120');
                return false;
            }
            break;

        case 'date':
            // HTML5 date picker returns YYYY-MM-DD
            if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
                showFieldError(field, 'Please enter a valid date');
                return false;
            }
            break;

        case 'gender':
        case 'railwayZone':
        case 'diseaseType':
            if (!value) {
                showFieldError(field, 'Please select an option');
                return false;
            }
            break;
    }

    return true;
}

/**
 * Show field error message
 */
function showFieldError(field, message) {
    const errorElement = document.getElementById(`${field.id}Error`);
    if (errorElement) {
        errorElement.textContent = message;
    }
    field.classList.add('error');
    field.setAttribute('aria-invalid', 'true');
}

/**
 * Clear field error message
 */
function clearFieldError(field) {
    const errorElement = document.getElementById(`${field.id}Error`);
    if (errorElement) {
        errorElement.textContent = '';
    }
    field.classList.remove('error');
    field.removeAttribute('aria-invalid');
}

/**
 * Collect form data into AppState
 */
function collectFormData() {
    const form = document.getElementById('certificateForm');
    const formData = new FormData(form);

    AppState.formData = {
        journeyType: formData.get('journeyType'),
        patientName: formData.get('patientName').trim(),
        fatherName: formData.get('fatherName').trim(),
        ncNumber: formData.get('ncNumber').trim(),
        age: formData.get('age').trim(),
        gender: formData.get('gender'),
        diseaseType: formData.get('diseaseType'),
        attender: formData.get('attender'),
        hospitalName: formData.get('hospitalName').trim(),
        stationName: formData.get('stationName').trim(),
        railwayZone: formData.get('railwayZone'),
        fromStation: formData.get('fromStation').trim(),
        toStation: formData.get('toStation').trim(),
        place: formData.get('place').trim(),
        date: formatDateToDisplay(formData.get('date'))
    };
}

/**
 * Convert YYYY-MM-DD to DD-MM-YYYY for display/PDF
 */
function formatDateToDisplay(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    // data.date is YYYY-MM-DD from picker
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

/**
 * Generate PDF certificate
 */
async function generatePDF() {
    const generateBtn = document.getElementById('generateBtn');
    const btnText = generateBtn.querySelector('.btn-text');
    const btnLoader = generateBtn.querySelector('.btn-loader');

    try {
        // Show loading state
        AppState.isGenerating = true;
        generateBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoader.style.display = 'flex';

        // Call PDF generator (defined in pdf-generator.js)
        await createCertificatePDF(AppState.formData);

        Notifications.success('Certificate generated successfully! Use your browser\'s print dialog to save as PDF.');

        // Clear form after successful generation
        setTimeout(() => {
            clearForm();
        }, 1500); // Delay to allow user to see success message and print dialog


    } catch (error) {
        console.error('Error generating PDF:', error);
        Notifications.error('An error occurred while generating the certificate. Please try again.');
    } finally {
        // Reset loading state
        AppState.isGenerating = false;
        generateBtn.disabled = false;
        btnText.style.display = 'block';
        btnLoader.style.display = 'none';
    }
}

// Export for use in other modules
window.AppUtils = {
    switchMode,
    clearForm,
    fillFormWithData
};
