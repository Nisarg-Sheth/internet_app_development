// Export Service for CSV and PDF generation (BR E.4)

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

export function exportToPDF(title, rows, headers) {
  if (!rows || !rows.length) {
    alert('No data available to export.')
    return
  }

  const headerKeys = Object.keys(headers)
  const headerLabels = Object.values(headers)

  // Create a clean, print-ready document window
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    alert('Please allow popups to export the PDF report.')
    return
  }

  const tableHeaderHtml = headerLabels.map((lbl) => `<th style="padding: 10px; border: 1px solid #ddd; background: #e9f7ef; color: #198754; font-size: 13px;">${lbl}</th>`).join('')

  const tableRowsHtml = rows
    .map((row, idx) => {
      const bg = idx % 2 === 0 ? '#ffffff' : '#fcfcfc'
      const cells = headerKeys
        .map((k) => `<td style="padding: 9px; border: 1px solid #ddd; font-size: 12px;">${row[k] !== undefined && row[k] !== null ? row[k] : ''}</td>`)
        .join('')
      return `<tr style="background: ${bg};">${cells}</tr>`
    })
    .join('')

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - EcoEmpower Report</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; padding: 25px; color: #333; margin: 0; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #20c997; padding-bottom: 12px; margin-bottom: 20px; }
          .title { color: #0f5132; margin: 0; font-size: 22px; }
          .meta { font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          .badge { display: inline-block; background: #20c997; color: white; padding: 3px 8px; border-radius: 4px; font-size: 11px; }
          .footer { margin-top: 30px; font-size: 11px; color: #888; text-align: center; border-top: 1px solid #eee; padding-top: 10px; }
          @media print {
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 15px; text-align: right;">
          <button onclick="window.print()" style="padding: 8px 16px; background: #198754; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 14px;">
            🖨️ Print / Save as PDF
          </button>
        </div>
        <div class="header">
          <div>
            <h1 class="title">🌿 EcoEmpower Official Data Export</h1>
            <div style="font-size: 14px; font-weight: 600; color: #198754; margin-top: 4px;">${title}</div>
          </div>
          <div class="meta" style="text-align: right;">
            <div>Export Date: ${new Date().toLocaleDateString()}</div>
            <div>Total Records: ${rows.length}</div>
            <div class="badge">Verified System Report</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>${tableHeaderHtml}</tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>

        <div class="footer">
          Generated automatically by EcoEmpower Web Platform • Supporting youth climate action & mental well-being.
        </div>
      </body>
    </html>
  `

  printWindow.document.open()
  printWindow.document.write(htmlContent)
  printWindow.document.close()
  setTimeout(() => {
    printWindow.focus()
  }, 250)
}
