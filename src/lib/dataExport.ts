export function exportToJSON<T>(data: T, filename: string): void {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  downloadBlob(blob, `${filename}.json`);
}

export function exportToCSV(data: any[], filename: string): void {
  if (!data || data.length === 0) {
    throw new Error('No data to export');
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        const stringValue = value === null || value === undefined ? '' : String(value);
        return stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')
          ? `"${stringValue.replace(/"/g, '""')}"`
          : stringValue;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `${filename}.csv`);
}

export function exportToPDF(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'application/pdf' });
  downloadBlob(blob, `${filename}.pdf`);
}

export async function exportReportToPDF(
  reportId: string,
  reportData: any
): Promise<void> {
  const htmlContent = generateReportHTML(reportData);

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Failed to open print window. Please allow popups.');
  }

  printWindow.document.write(htmlContent);
  printWindow.document.close();

  setTimeout(() => {
    printWindow.print();
  }, 250);
}

function generateReportHTML(reportData: any): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>ON1ON Revenue Report</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 40px;
            color: #333;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #00FF88;
            padding-bottom: 20px;
          }
          .logo {
            font-size: 32px;
            font-weight: bold;
            color: #00FF88;
          }
          .section {
            margin: 30px 0;
          }
          .section-title {
            font-size: 20px;
            font-weight: bold;
            color: #1a1a2e;
            margin-bottom: 15px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 10px;
          }
          .metric {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
          }
          .metric-label {
            font-weight: 500;
          }
          .metric-value {
            font-weight: bold;
            color: #00FF88;
          }
          .recommendation {
            background: #f8f9fa;
            padding: 15px;
            margin: 10px 0;
            border-left: 4px solid #00FF88;
          }
          .footer {
            margin-top: 50px;
            text-align: center;
            color: #666;
            font-size: 12px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">ON1ON</div>
          <p>Revenue Analysis Report</p>
          <p style="color: #666; font-size: 14px;">
            Generated: ${new Date().toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>

        <div class="section">
          <div class="section-title">Business Overview</div>
          <div class="metric">
            <span class="metric-label">Business Name:</span>
            <span class="metric-value">${reportData.businessName || 'N/A'}</span>
          </div>
          <div class="metric">
            <span class="metric-label">Location:</span>
            <span class="metric-value">${reportData.location || 'Las Vegas, NV'}</span>
          </div>
          <div class="metric">
            <span class="metric-label">Scan Date:</span>
            <span class="metric-value">${reportData.scanDate || new Date().toLocaleDateString()}</span>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Revenue Insights</div>
          <div class="metric">
            <span class="metric-label">Potential Revenue Loss:</span>
            <span class="metric-value">$${reportData.potentialLoss?.toLocaleString() || '0'}/year</span>
          </div>
          <div class="metric">
            <span class="metric-label">Optimization Score:</span>
            <span class="metric-value">${reportData.score || 0}/100</span>
          </div>
        </div>

        ${reportData.recommendations ? `
          <div class="section">
            <div class="section-title">Key Recommendations</div>
            ${reportData.recommendations.map((rec: any, i: number) => `
              <div class="recommendation">
                <strong>${i + 1}. ${rec.title || 'Recommendation'}</strong>
                <p>${rec.description || ''}</p>
                <p style="color: #00FF88; font-weight: bold;">
                  Potential Impact: $${rec.impact?.toLocaleString() || '0'}/year
                </p>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div class="footer">
          <p>ON1ON.Live - AI Revenue Advisor for Vegas Food Trucks</p>
          <p>Visit on1on.live for more information</p>
        </div>
      </body>
    </html>
  `;
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function exportAllUserData(userId: string): Promise<void> {
  try {
    const response = await fetch(`/api/users/${userId}/export`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to export user data');
    }

    const data = await response.json();
    exportToJSON(data, `on1on-data-export-${Date.now()}`);
  } catch (error) {
    console.error('Export failed:', error);
    throw error;
  }
}

export function exportTableData(
  tableElement: HTMLTableElement,
  filename: string,
  format: 'csv' | 'json' = 'csv'
): void {
  const rows = Array.from(tableElement.querySelectorAll('tr'));
  const data = rows.map(row => {
    const cells = Array.from(row.querySelectorAll('td, th'));
    return cells.map(cell => cell.textContent?.trim() || '');
  });

  if (format === 'csv') {
    const csvContent = data.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    downloadBlob(blob, `${filename}.csv`);
  } else {
    const headers = data[0];
    const jsonData = data.slice(1).map(row => {
      const obj: any = {};
      headers.forEach((header, index) => {
        obj[header] = row[index];
      });
      return obj;
    });
    exportToJSON(jsonData, filename);
  }
}
