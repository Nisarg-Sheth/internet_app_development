// Export Service for CSV and direct PDF download
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

export function exportToCSV(filename, rows, headers) {
  if (!rows || !rows.length) {
    alert('No data available to export.')
    return
  }

  // Generate CSV Header
  const headerKeys = Object.keys(headers)
  const headerLabels = Object.values(headers)
  const csvRows = [headerLabels.join(',')]

  // Generate CSV Rows
  rows.forEach((row) => {
    const values = headerKeys.map((key) => {
      let cell = row[key] === null || row[key] === undefined ? '' : String(row[key])
      // Escape double quotes
      cell = cell.replace(/"/g, '""')
      // Wrap in quotes if it contains commas, quotes, or newlines
      if (cell.search(/("|,|\n)/g) >= 0) {
        cell = `"${cell}"`
      }
      return cell
    })
    csvRows.push(values.join(','))
  })

  const csvString = csvRows.join('\n')
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Generate and trigger a direct PDF file download (no new tabs or popup windows)
 * @param {string} title - Report title
 * @param {Array<Object>} rows - Data rows to export
 * @param {Object} headers - Key-to-label mapping for columns
 */
export function exportToPDF(title, rows, headers) {
  if (!rows || !rows.length) {
    alert('No data available to export.')
    return
  }

  const headerKeys = Object.keys(headers)
  const headerLabels = Object.values(headers)

  // Format table body data
  const tableBody = rows.map((row) => {
    return headerKeys.map((k) => {
      const val = row[k]
      return val !== undefined && val !== null ? String(val) : ''
    })
  })

  // Initialize jsPDF (portrait, mm, a4)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  })

  // Branding Header
  doc.setFontSize(16)
  doc.setTextColor(25, 135, 84) // EcoEmpower Forest Green
  doc.text('EcoEmpower Official Report', 14, 16)

  // Report Title
  doc.setFontSize(12)
  doc.setTextColor(33, 37, 41)
  doc.text(title, 14, 24)

  // Metadata (Export Date & Record Count)
  doc.setFontSize(9)
  doc.setTextColor(108, 117, 125)
  const exportDate = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
  doc.text(`Exported: ${exportDate}  |  Total Records: ${rows.length}`, 14, 31)

  // Divider line
  doc.setDrawColor(32, 201, 151)
  doc.setLineWidth(0.5)
  doc.line(14, 34, 196, 34)

  // Render Table with autoTable
  autoTable(doc, {
    head: [headerLabels],
    body: tableBody,
    startY: 38,
    theme: 'striped',
    headStyles: {
      fillColor: [25, 135, 84],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [33, 37, 41]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 248]
    },
    margin: { left: 14, right: 14 },
    didDrawPage: (data) => {
      // Footer text on each page
      const pageHeight = doc.internal.pageSize.height || 297
      doc.setFontSize(10)
      doc.setTextColor(150, 150, 150)
      doc.text(
        'EcoEmpower Web Platform • Supporting youth climate action & mental well-being.',
        14,
        pageHeight - 8
      )
      const pageCount = doc.internal.getNumberOfPages()
      doc.text(
        `Page ${data.pageNumber} of ${pageCount}`,
        196 - 15,
        pageHeight - 8
      )
    }
  })

  // Clean filename for the direct download
  const sanitizedTitle = String(title || 'EcoEmpower_Report')
    .replace(/[^a-zA-Z0-9_\- ]/g, '')
    .trim()
    .replace(/\s+/g, '_')

  // Direct PDF download to user device (no tab opening)
  doc.save(`${sanitizedTitle}.pdf`)
}
