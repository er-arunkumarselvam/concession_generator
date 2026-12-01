/**
 * Railway Medical Concession Certificate PDF Generator - Simplified Version
 * Uses browser's native print functionality for reliable PDF generation
 */

/**
 * Escape HTML special characters while preserving spaces and complete strings
 */
function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Main function to create certificate and download as PDF
 */
async function createCertificatePDF(formData) {
    // Create a new window with the certificate content
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
        throw new Error('Pop-up was blocked. Please allow pop-ups to print or save the certificate.');
    }

    const safeData = {
        ...formData,
        ncNumber: escapeHtml(formData.ncNumber),
        diseaseType: escapeHtml(formData.diseaseType),
        stationName: escapeHtml(formData.stationName),
        railwayZone: escapeHtml(formData.railwayZone),
        patientName: escapeHtml(formData.patientName),
        fatherName: escapeHtml(formData.fatherName),
        fromStation: escapeHtml(formData.fromStation),
        toStation: escapeHtml(formData.toStation),
        hospitalName: escapeHtml(formData.hospitalName),
        age: escapeHtml(formData.age),
        gender: escapeHtml(formData.gender),
        place: escapeHtml(formData.place),
        date: escapeHtml(formData.date)
    };

    // Generate HTML content based on journey type
    const htmlContent = formData.journeyType === 'outward'
        ? generateOutwardCertificate(safeData)
        : generateReturnCertificate(safeData);

    // Write the HTML to the new window
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Wait for content to load, then trigger print
    printWindow.onload = function () {
        setTimeout(() => {
            printWindow.print();
            // Don't close automatically - user may want to save as PDF manually
        }, 250);
    };
}

/**
 * Generate Outward Journey Certificate HTML
 */
function generateOutwardCertificate(data) {
    const attenderText = data.attender === 'with' ? 'WITH  ATTENDER' : 'WITHOUT  ATTENDER';

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        @page {
            size: A4;
            margin: 0; /* This removes standard browser header/footer */
        }
        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 10pt;
            line-height: 1.3;
            margin: 0;
            padding: 50pt 60pt; /* Apply margins here instead of @page */
        }
       .nc-number {
            text-align: right;
            font-weight: bold;
            font-size: 10pt;
            margin-bottom: 10pt;
        }
        .header {
            font-weight: bold;
            margin-bottom: 10pt;
            font-size: 10pt;
        }
        .title {
            font-weight: bold;
            display: inline;
        }
        .journey-type {
            text-align: center;
            font-weight: bold;
            margin: 15pt 0;
            font-size: 10pt;
        }
        .attender-box {
            float: right;
            border: 2px solid black;
            padding: 5pt 10pt;
            font-weight: bold;
            margin-left: 10pt;
        }
        .section {
            margin-bottom: 10pt;
            clear: both;
            text-align: justify;
        }
        .bold {
            font-weight: bold;
        }
        .signature-section {
            margin-top: 30pt;
            text-align: right;
            font-size: 9pt;
        }
        .notes {
            margin-top: 30pt;
            font-size: 8pt;
        }
        @media print {
            body {
                margin: 0;
            }
        }
    </style>
</head>
<body>
    <div class="nc-number">N.C.No.${data.ncNumber}</div>
    
    <div class="header">MAS/GOVT. STANLEY HOSPITAL/ 101/2025.2025/${data.diseaseType}/</div>
    
    <div>
        <span class="title">CONCESSION CERTIFICATE</span> Concession to Cance/Thalassemia Major/Heart (only for heart operation)/T.B./Lupas Valgaris/Non-infections Leprosy Patient suffering from severe/moderate fom of Haemophilia / AIDS patientsfor treatment at nominated ART centres Kidney patients only for dialsis/Kidney transplant operation patients / Sickle Cell Anaemia patients/Aplastic Anaemia patients.
    </div>
    
    <div class="journey-type">OUTWARD JOURNEY</div>
    
    <div class="section">
        From for the purpose of issue of Rail Concession to Cancer / Thalassmia Major Heart(only for heart operation) / T.B./Lupas Valgaris / Non-infections Leprosy Patient suffering from severe/moderate fom of Haemophilia / AIDS patients for treatment at nominated ART centres Kidney patients only for dialsis/Kidney transplantoperation / Sikle Cell Anaemia/Aplastic patients to be used officer-in-charge of the recognized hospital by Health Department of Centaral Government of the Concerned State Government
    </div>
    
    <div class="section">To</div>
    
    <div class="section">
        <div class="bold">The Station Master,</div>
        <div><span class="bold">${data.stationName}</span> (Station)</div>
        <div><span class="bold">${data.railwayZone}</span> (Railway)</div>
    </div>
    
    <div class="attender-box">${attenderText}</div>
    
    <div class="section">
        This for to certify that <span class="bold">${data.patientName}</span>, S/o.${data.fatherName}, whose particulars are furnished below, is bonafide Cancer/Thalassemia Major/Heart only for Heart operation/ T.B/Lupas Valgaris/Non-infections Leprosy Patient suffering from severe/moderate fom of Haemophilia / AIDS patients for treatment at nominated ART centres Kidney patients only for dialsis/Kidney transplantoperation / Sikle Cell Anaemia/Aplastic Anaemia Patients**andrequired to travel from <span class="bold">${data.fromStation}</span> to <span class="bold">${data.toStation}</span> on discharge from / after re-examination / periodical checkup/ operation**at <span class="bold">${data.hospitalName}</span> / instute Centre.
    </div>
    
    <div class="section">
        (a) Age – ${data.age}<br>
        (b) Sex – ${data.gender}
    </div>
    
    <div class="section">
        Station : ${data.place}<br>
        Date : ${data.date}
    </div>
    
    <div class="signature-section">
        Signature...........................................<br>
        <span style="margin-left: 30pt;">Officer in-charge of the</span><br>
        <span style="margin-left: -30pt;">( Hospital/institute reconized by Health Department of Central</span><br>
        <span style="margin-left: -10pt;">Government/State Government Nomminated Anti Retroviral</span><br>
        <span style="margin-left: 10pt;">Theraphy (ART) Centre in case of AIDS Patients</span><br>
        <span style="margin-left: 10pt;">Seal / Stamp of the Hospital / instute / centre</span>
    </div>
    
    <div class="notes">
        **Strike out where not applicable<br>
        * Indicate name of the Hospital/instittue (Recognized by health Department of Central<br>
        Government or the<br>
        State Government concerned) Nommomated Centre<br>
        .<br>
        Note<br>
        1. This certificate is valid for three months<br>
        2. No alteration in lilts from is permitted<br>
        3. Certificate shoud be issued to patients only for travelling from the station serving the recognized Hospital/institute/Centre to the stationhis place of residence
    </div>
</body>
</html>
    `;
}

/**
 * Generate Return Journey Certificate HTML
 */
function generateReturnCertificate(data) {
    const attenderText = data.attender === 'with' ? 'WITH  ATTENDER' : 'WITHOUT  ATTENDER';

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        @page {
            size: A4;
            margin: 0; /* This removes standard browser header/footer */
        }
        body {
            font-family: Arial, Helvetica, sans-serif;
            font-size: 10pt;
            line-height: 1.3;
            margin: 0;
            padding: 50pt 60pt; /* Apply margins here instead of @page */
        }
        .nc-number {
            text-align: right;
            font-weight: bold;
            font-size: 10pt;
            margin-bottom: 10pt;
        }
        .header {
            font-weight: bold;
            margin-bottom: 10pt;
            font-size: 10pt;
        }
        .title {
            font-weight: bold;
            display: inline;
        }
        .journey-type {
            text-align: center;
            font-weight: bold;
            margin: 15pt 0;
            font-size: 10pt;
        }
        .attender-box {
            float: right;
            border: 2px solid black;
            padding: 5pt 10pt;
            font-weight: bold;
            margin-left: 10pt;
        }
        .section {
            margin-bottom: 10pt;
            clear: both;
            text-align: justify;
        }
        .bold {
            font-weight: bold;
        }
        .signature-section {
            margin-top: 30pt;
            text-align: right;
            font-size: 9pt;
        }
        .notes {
            margin-top: 30pt;
            font-size: 8pt;
        }
        @media print {
            body {
                margin: 0;
            }
        }
    </style>
</head>
<body>
    <div class="nc-number">N.C.No.${data.ncNumber}</div>
    
    <div class="header">MAS/GOVT. STANLEY HOSPITAL/ 101/2025.2025/${data.diseaseType}/</div>
    
    <div>
        <span class="title">CONCESSION CERTIFICATE</span> Concession to Cance/Thalassemia Major/Heart (only for heart operation)/T.B./Lupas Valgaris/Non-infections Leprosy Patient suffering from severe/moderate fom of Haemophilia / AIDS patientsfor treatment at nominated ART centres Kidney patients only for dialsis/Kidney transplant operation patients / Sickle Cell Anaemia patients/Aplastic Anaemia patients.
    </div>
    
    <div class="journey-type">RETURN JOURNEY</div>
    
    <div class="section">
        From for the purpose of issue of Rail Concession to Cancer / Thalassmia Major /Heart (only for heart operation) / T.B./Lupas Valgaris / Non-infections Leprosy Patient suffering from severe/moderate fom of Haemophilia / AIDS patients for treatment at nominated ART centres Kidney patients only for dialsis/Kidney transplantoperation /Sickle Cell Anaemia/Aplastic patients to be used officer-in-charge of the recognized hospital by Health Department of Centaral Government of the Concerned State Government
    </div>
    
    <div class="section">To</div>
    
    <div class="section">
        <div class="bold">The Station Master,</div>
        <div><span class="bold">${data.stationName}</span> (Station)</div>
        <div><span class="bold">${data.railwayZone}</span> (Railway)</div>
    </div>
    
    <div class="attender-box">${attenderText}</div>
    
    <div class="section">
        This for to certify that <span class="bold">${data.patientName}</span>, S/o.${data.fatherName}, whose particulars are furnished below, is bonafide Cancer/Thalassemia Major/Heart only for Heart operation/ T.B/Lupas Valgaris/Non-infections Leprosy Patient suffering from severe/moderate fom of Haemophilia / AIDS patients for treatment at nominated ART centres Kidney patients only for dialsis/Kidney transplantoperation / Sikle Cell Anaemia/Aplastic Anaemia Patients**andrequired to travel from <span class="bold">${data.fromStation}</span> to <span class="bold">${data.toStation}</span> on discharge from / after re-examination / periodical checkup/ operation**at <span class="bold">${data.hospitalName}</span> / instute Centre.
    </div>
    
    <div class="section">
        (a) Age – ${data.age}<br>
        (b) Sex – ${data.gender}
    </div>
    
    <div class="section">
        Station : ${data.place}<br>
        Date : ${data.date}
    </div>
    
    <div class="signature-section">
        Signature...........................................<br>
        <span style="margin-left: 30pt;">Officer in-charge of the</span><br>
        <span style="margin-left: -30pt;">( Hospital/institute reconized by Health Department of Central</span><br>
        <span style="margin-left: -10pt;">Government/State Government Nomminated Anti Retroviral</span><br>
        <span style="margin-left: 10pt;">Theraphy (ART) Centre in case of AIDS Patients</span><br>
        <span style="margin-left: 10pt;">Seal / Stamp of the Hospital / instute / centre</span>
    </div>
    
    <div class="notes">
        **Strike out where not applicable<br>
        * Indicate name of the Hospital/instittue (Recognized by health Department of Central<br>
        Government or the<br>
        State Government concerned) Nommomated Centre<br>
        .<br>
        Note<br>
        1. This certificate is valid for three months<br>
        2. No alteration in lilts from is permitted<br>
        3. Certificate shoud be issued to patients only for travelling from the station serving the recognized Hospital/institute/Centre to the stationhis place of residence
    </div>
</body>
</html>
    `;
}

// Export for use in app.js
window.createCertificatePDF = createCertificatePDF;
