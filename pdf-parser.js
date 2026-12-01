/**
 * PDF Parser Module - Enhanced Version with Better Diagnostics
 * Extracts text and data from uploaded Railway Medical Concession Certificate PDFs
 */

/**
 * Parse PDF file and extract form data
 * @param {File} file - PDF file to parse
 * @returns {Promise<Object>} Extracted form data
 */
async function parsePDFFile(file) {
    try {
        // Read file as ArrayBuffer
        const arrayBuffer = await file.arrayBuffer();

        // Load PDF document
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        console.log(`📄 PDF loaded: ${pdf.numPages} page(s)`);

        // Extract text from all pages
        let fullText = '';
        let totalItems = 0;

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();

            console.log(`📄 Page ${i}: ${textContent.items.length} text items`);
            totalItems += textContent.items.length;

            // Extract text
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';

            // Show sample of extracted text
            if (textContent.items.length > 0) {
                const sample = pageText.substring(0, 200);
                console.log(`📄 Page ${i} text sample:`, sample);
            }
        }

        console.log('📄 Total text items extracted:', totalItems);
        console.log('📄 Total text length:', fullText.length);
        console.log('📄 Full extracted text:', fullText);

        // Check if any text was extracted
        if (fullText.trim().length === 0) {
            console.error('❌ No text found in PDF');
            throw new Error('This PDF appears to be image-based (scanned). PDF text extraction only works with text-based PDFs.\n\nPlease either:\n1. Use a text-based PDF certificate, OR\n2. Enter the data manually in the form');
        }

        // Parse extracted text to form data
        const formData = extractFormFieldsFromText(fullText);

        console.log('✅ Extracted Fields:', formData);
        console.log('✅ Number of fields extracted:', Object.keys(formData).length);

        // Check if meaningful data was extracted
        const extractedFieldCount = Object.keys(formData).filter(k => !['attender', 'journeyType'].includes(k)).length;
        if (extractedFieldCount === 0) {
            console.warn('⚠️ No data fields extracted from text. Text may not match expected certificate format.');
            console.warn('⚠️ You can still enter data manually.');
        }

        return formData;
    } catch (error) {
        console.error('❌ PDF parsing error:', error);
        throw error;
    }
}

/**
 * Extract form fields from PDF text using pattern matching
 * @param {string} text - Extracted PDF text
 * @returns {Object} Form field data
 */
function extractFormFieldsFromText(text) {
    const data = {};

    console.log('🔍 Starting field extraction...');

    // Extract N.C. Number - more flexible pattern
    const ncPatterns = [
        /N\.C\.?\s*No\.?\s*[:-]?\s*(\d+\/\d+)/i,
        /N\.C\.No\.(\d+\/\d+)/i,
        /NC\s*Number[:\s]+(\d+\/\d+)/i
    ];
    for (const pattern of ncPatterns) {
        const match = text.match(pattern);
        if (match) {
            data.ncNumber = match[1];
            console.log('✓ Found NC Number:', match[1]);
            break;
        }
    }

    // Extract Journey Type
    if (text.includes('OUTWARD JOURNEY') || text.includes('Outward Journey')) {
        data.journeyType = 'outward';
        console.log('✓ Found Journey Type: outward');
    } else if (text.includes('RETURN JOURNEY') || text.includes('Return Journey')) {
        data.journeyType = 'return';
        console.log('✓ Found Journey Type: return');
    }

    // Extract Disease Type - improved pattern
    const diseasePatterns = [
        /HOSPITAL[\/\s]+\d+[\/\d.]+[\/\s]+([A-Z][A-Z\s]+?)\//,
        /2025[\/\s]+([A-Z][A-Z\s]+?)\//,
        /DISEASE[\/\s]+([A-Z][A-Z\s]+)/i
    ];
    for (const pattern of diseasePatterns) {
        const match = text.match(pattern);
        if (match) {
            data.diseaseType = match[1].trim();
            console.log('✓ Found Disease Type:', match[1].trim());
            break;
        }
    }

    // Extract Patient Name - more flexible
    const patientPatterns = [
        /certify that\s+([A-Z][A-Za-z.\s]{2,50}?),?\s+S\/o/i,
        /certify that\s+([A-Z\s.-]+?),\s*S\/o/i,
        /that\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s*,?\s*S\/o/i
    ];

    const isBoilerplate = (name) => {
        const lower = name.toLowerCase();
        return lower.includes('particulars are furnished') ||
            lower.includes('whose particulars') ||
            lower.includes('certify that') ||
            lower.includes('furnished below') ||
            lower.length < 2;
    };

    for (const pattern of patientPatterns) {
        const match = text.match(pattern);
        if (match) {
            const name = match[1].trim().replace(/[,\.]$/, '').trim();
            if (!isBoilerplate(name)) {
                data.patientName = name;
                console.log('✓ Found Patient Name:', name);
                break;
            }
        }
    }

    // Extract Father's Name - improved patterns
    const fatherPatterns = [
        /S[.\/][Oo][.\s:]+([A-Z][A-Za-z.\s]{2,40}?),?\s+whose/i,
        /S[.\/][Oo][.\s:]+([A-Z\s.-]{2,40}?),?\s*whose/i,
        /S[.\/][Oo][.\s:]+([A-Z][A-Za-z.\s]{2,40}?)(?:,|\n|$)/i,
        /Father's\s+Name[.\s:]+([A-Z][A-Za-z.\s]{2,40}?)(?:,|\n|$)/i
    ];
    for (const pattern of fatherPatterns) {
        const match = text.match(pattern);
        if (match) {
            const name = match[1].trim().replace(/[,\.]$/, '').trim();
            if (!isBoilerplate(name)) {
                data.fatherName = name;
                console.log('✓ Found Father Name:', name);
                break;
            }
        }
    }

    // Extract Age - multiple formats
    const agePatterns = [
        /\(a\)\s*[Aa]ge\s*[–-]\s*(\d+)/,
        /age\s*[–:-]\s*(\d+)/i,
        /Age\s+–\s+(\d+)/
    ];
    for (const pattern of agePatterns) {
        const match = text.match(pattern);
        if (match) {
            data.age = match[1];
            console.log('✓ Found Age:', match[1]);
            break;
        }
    }

    // Extract Gender/Sex - multiple formats
    const genderPatterns = [
        /\(b\)\s*[Ss]ex\s*[–-]\s*([A-Za-z]+)/,
        /sex\s*[–:-]\s*([A-Za-z]+)/i,
        /Sex\s+–\s+([A-Za-z]+)/
    ];
    for (const pattern of genderPatterns) {
        const match = text.match(pattern);
        if (match) {
            const gender = match[1].trim();
            data.gender = gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();
            console.log('✓ Found Gender:', data.gender);
            break;
        }
    }

    // Extract Attender status - case insensitive
    if (/WITH\s+ATTENDER/i.test(text)) {
        data.attender = 'with';
        console.log('✓ Found Attender: with');
    } else if (/WITHOUT\s+ATTENDER/i.test(text)) {
        data.attender = 'without';
        console.log('✓ Found Attender: without');
    }

    // Extract Hospital Name - improved
    const hospitalPatterns = [
        /at\s+([A-Z][A-Za-z.\s]+Hospital[A-Za-z.\s]*?)\s*\/?\s*instute/i,
        /operation\*\*at\s+([A-Z][A-Za-z.\s]+Hospital)/i,
        /Hospital[:\s]+([A-Z][A-Za-z.\s]+)/i
    ];
    for (const pattern of hospitalPatterns) {
        const match = text.match(pattern);
        if (match) {
            data.hospitalName = match[1].trim().replace(/\s+\//g, '').replace(/\s+$/, '');
            console.log('✓ Found Hospital:', data.hospitalName);
            break;
        }
    }

    // Extract Station Name - preserve full multi-word station names
    const stationPatterns = [
        /The Station Master,?\s+(.+?)\s*,?\s*\(Station\)/i,
        /Station Master\s+(.+?)\s*,?\s*\(/i,
        /Station[:\s]+([A-Za-z0-9][A-Za-z0-9\s.'&\/()-]{1,120}?)(?=\s*\(Station\)|\s+Date|\r?\n|$)/i
    ];
    for (const pattern of stationPatterns) {
        const match = text.match(pattern);
        if (match) {
            data.stationName = match[1].trim();
            console.log('✓ Found Station Name:', data.stationName);
            break;
        }
    }

    // Extract Railway Zone
    const zonePatterns = [
        /\(Station\)\s+([A-Z][a-z]+)\s+\(Railway\)/,
        /Railway[:\s]+([A-Z][a-z]+)/i,
        /(Southern|Northern)\s+Railway/i
    ];
    for (const pattern of zonePatterns) {
        const match = text.match(pattern);
        if (match) {
            data.railwayZone = match[1].trim();
            console.log('✓ Found Railway Zone:', data.railwayZone);
            break;
        }
    }

    // First try combined From-To pattern (preserve complete multi-word station names)
    const combinedFromTo = text.match(
        /\btravel\s+from\s+(.+?)\s+\bto\b\s+(.+?)(?=\s+(?:on\s+discharge|on\/|on\b|at\b|after\b|for\b|during\b)|\s*\*\*|\r?\n|$)/i
    );
    if (combinedFromTo) {
        data.fromStation = combinedFromTo[1].trim();
        data.toStation = combinedFromTo[2].trim();
        console.log('✓ Found From-To Stations:', data.fromStation, '->', data.toStation);
    } else {
        // Fallback to individual patterns
        if (!data.fromStation) {
            const fromPatterns = [
                /\btravel\s+from\s+(.+?)(?=\s+\bto\b)/i,
                /\bfrom\s+([A-Za-z0-9][A-Za-z0-9\s.'&\/()-]+?)\s*\(?[Ss]tation\)?/i
            ];
            for (const pattern of fromPatterns) {
                const match = text.match(pattern);
                if (match) {
                    data.fromStation = match[1].trim();
                    console.log('✓ Found From Station:', data.fromStation);
                    break;
                }
            }
        }

        if (!data.toStation) {
            const toPatterns = [
                /\btravel\s+from\s+.+?\s+\bto\b\s+(.+?)(?=\s+(?:on\s+discharge|on\/|on\b|at\b|after\b|discharge\b|for\b|during\b)|\s*\*\*|\r?\n|$)/i,
                /\bto\s+([A-Za-z0-9][A-Za-z0-9\s.'&\/()-]+?)\s*\(?[Ss]tation\)?(?=\s+(?:on|at)\b|\r?\n|$)/i
            ];
            for (const pattern of toPatterns) {
                const match = text.match(pattern);
                if (match) {
                    data.toStation = match[1].trim();
                    console.log('✓ Found To Station:', data.toStation);
                    break;
                }
            }
        }
    }

    // Extract Place
    const placePatterns = [
        /Station\s*:\s*([A-Za-z\s]+?)\s+Date/,
        /Place[:\s]+([A-Za-z\s]+)/i
    ];
    for (const pattern of placePatterns) {
        const match = text.match(pattern);
        if (match) {
            data.place = match[1].trim();
            console.log('✓ Found Place:', data.place);
            break;
        }
    }

    // Extract Date - multiple formats and separators
    const datePatterns = [
        /Date\s*[:\s]\s*(\d{2}[-./\s]\d{2}[-./\s]\d{4})/,
        /(\d{2}[-./\s]\d{2}[-./\s]\d{4})/
    ];
    for (const pattern of datePatterns) {
        const match = text.match(pattern);
        if (match) {
            let dateStr = match[1].trim();
            // Normalize separators to -
            dateStr = dateStr.replace(/[./\s]/g, '-');
            data.date = dateStr;
            console.log('✓ Found Date:', dateStr);
            break;
        }
    }

    console.log('🔍 Field extraction complete');
    return data;
}

/**
 * Validate extracted data and fill defaults
 * @param {Object} data - Extracted data
 * @returns {Object} Validated data
 */
function validateExtractedData(data) {
    // Set defaults for missing fields
    if (!data.attender) data.attender = 'with';
    if (!data.journeyType) data.journeyType = 'outward';

    // Clean up extracted values
    Object.keys(data).forEach(key => {
        if (typeof data[key] === 'string') {
            // Remove extra whitespace and clean up
            data[key] = data[key].trim().replace(/\s+/g, ' ');

            // Fix common typos in extracted text
            if (key === 'diseaseType' && data[key].toUpperCase().includes('KINDEY')) {
                data[key] = data[key].toUpperCase().replace('KINDEY', 'KIDNEY');
            }
        }
    });

    return data;
}

// Export functions
window.PDFParser = {
    parse: parsePDFFile,
    extractFields: extractFormFieldsFromText,
    validate: validateExtractedData
};
