import { jsPDF } from 'jspdf';

export function exportReportToPDF(report, userProfile = null) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Custom Color Palette (RGB)
  const colors = {
    darkBg: [11, 15, 25],
    cardBg: [24, 28, 41],
    textWhite: [255, 255, 255],
    textGray: [156, 163, 175],
    medRed: [239, 68, 68],
    medTeal: [6, 182, 212],
    medGreen: [16, 185, 129],
    medYellow: [245, 158, 11]
  };

  // Header Banner
  doc.setFillColor(...colors.darkBg);
  doc.rect(0, 0, pageWidth, 40, 'F');

  // Pulse Line Graphic (Custom drawn using lines)
  doc.setDrawColor(...colors.medRed);
  doc.setLineWidth(0.8);
  doc.beginPath();
  doc.moveTo(10, 20);
  doc.lineTo(35, 20);
  doc.lineTo(38, 12);
  doc.lineTo(41, 28);
  doc.lineTo(44, 18);
  doc.lineTo(47, 22);
  doc.lineTo(50, 20);
  doc.lineTo(75, 20);
  doc.stroke();

  // App Brand Name
  doc.setTextColor(...colors.textWhite);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('MEDICHECK AI', 80, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...colors.medTeal);
  doc.text('CLINICAL TRIAGE SCREENING REPORT', 80, 28);

  // Decorative border line
  doc.setDrawColor(...colors.medTeal);
  doc.setLineWidth(1);
  doc.line(0, 40, pageWidth, 40);

  let y = 50;

  // Metadata Panel
  doc.setFontSize(10);
  doc.setTextColor(50, 50, 50); // Dark grey text for readability in print (white page)
  doc.setFont('helvetica', 'bold');
  doc.text('REPORT DETAILS', 14, y);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  const reportDate = report.timestamp ? new Date(report.timestamp).toLocaleString() : new Date().toLocaleString();
  doc.text(`Date/Time: ${reportDate}`, 14, y + 5);
  doc.text(`Report ID: MC-${report.id || Math.random().toString(36).substr(2, 9).toUpperCase()}`, 14, y + 10);
  
  // Patient Profile section
  if (userProfile) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(50, 50, 50);
    doc.text('PATIENT PROFILE', 110, y);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(`Name: ${userProfile.displayName || 'Anonymous'}`, 110, y + 5);
    doc.text(`Age: ${userProfile.age || 'N/A'}  |  Sex: ${userProfile.gender || 'N/A'}`, 110, y + 10);
    doc.text(`Allergies: ${userProfile.allergies || 'None reported'}`, 110, y + 15);
  }

  y += 25;

  // Divider Line
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.2);
  doc.line(14, y, pageWidth - 14, y);
  
  y += 8;

  // Symptoms Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.darkBg);
  doc.text('PATIENT SYMPTOMS SUBMITTED', 14, y);
  
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  const splitSymptoms = doc.splitTextToSize(report.symptoms || "No symptoms listed.", pageWidth - 28);
  doc.text(splitSymptoms, 14, y);
  
  y += (splitSymptoms.length * 5) + 6;

  // Severity / Risk Indicator Box
  const risk = report.riskLevel || 'Low';
  let bannerColor = colors.medGreen;
  if (risk.toLowerCase() === 'medium') bannerColor = colors.medYellow;
  if (risk.toLowerCase() === 'high') bannerColor = colors.medRed;

  doc.setFillColor(...bannerColor);
  doc.rect(14, y, pageWidth - 28, 12, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`CLINICAL RISK LEVEL: ${risk.toUpperCase()}`, 18, y + 7.5);
  
  y += 18;

  // Conditions Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.darkBg);
  doc.text('POSSIBLE CONDITIONS IDENTIFIED (AI ASSESSMENT)', 14, y);
  
  y += 6;

  // Conditions List
  const conditions = report.conditions || [];
  if (conditions.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.text('No matching conditions identified.', 18, y);
    y += 8;
  } else {
    conditions.forEach((cond) => {
      // Check if text runs over page height
      if (y > pageHeight - 50) {
        doc.addPage();
        y = 20;
      }

      // Draw light grey background bullet
      doc.setFillColor(245, 245, 247);
      doc.rect(14, y - 4, pageWidth - 28, 18, 'F');
      
      // Condition Name & Probability
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(40, 40, 40);
      doc.text(`${cond.name}`, 18, y + 1);
      
      // Badge for confidence
      doc.setFillColor(230, 235, 245);
      doc.rect(pageWidth - 38, y - 2, 20, 5, 'F');
      doc.setFontSize(8);
      doc.setTextColor(50, 70, 150);
      doc.text(`Conf. ${cond.probability}%`, pageWidth - 36, y + 1.5);

      // Explanation
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(80, 80, 80);
      const splitExplanation = doc.splitTextToSize(cond.explanation || "", pageWidth - 36);
      doc.text(splitExplanation, 18, y + 6);

      y += 20;
    });
  }

  y += 2;

  // Emergency Alert Card
  if (report.emergencyWarning) {
    if (y > pageHeight - 50) {
      doc.addPage();
      y = 20;
    }
    
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(248, 180, 180);
    doc.setLineWidth(0.4);
    doc.rect(14, y, pageWidth - 28, 18, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...colors.medRed);
    doc.text('EMERGENCY SOS ADVISORY:', 18, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const splitEmergency = doc.splitTextToSize(report.emergencyWarning, pageWidth - 36);
    doc.text(splitEmergency, 18, y + 10);

    y += 24;
  }

  // Recommended Actions
  if (y > pageHeight - 60) {
    doc.addPage();
    y = 20;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.darkBg);
  doc.text('RECOMMENDED GENERAL ACTIONS', 14, y);
  
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);

  const actions = report.recommendedActions || [];
  if (actions.length === 0) {
    doc.text('- Monitor symptoms and consult a physician if worsening.', 18, y);
    y += 6;
  } else {
    actions.forEach((act) => {
      if (y > pageHeight - 35) {
        doc.addPage();
        y = 20;
      }
      doc.text(`[ ]  ${act}`, 18, y);
      y += 6;
    });
  }

  // Disclaimer Footer (Always at the bottom of the last page)
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.2);
  doc.line(14, pageHeight - 25, pageWidth - 14, pageHeight - 25);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('MEDICAL DISCLAIMER:', 14, pageHeight - 20);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.text(
    'This report is generated by an artificial intelligence screening tool and is for educational and triage guidance purposes only.',
    14,
    pageHeight - 16
  );
  doc.text(
    'It does NOT constitute medical diagnosis, advice, or treatment. Always consult a certified healthcare professional for clinical decisions.',
    14,
    pageHeight - 12
  );

  // Save the PDF
  doc.save(`MediCheck_Report_${report.id || Math.random().toString(36).substr(2, 5).toUpperCase()}.pdf`);
}
