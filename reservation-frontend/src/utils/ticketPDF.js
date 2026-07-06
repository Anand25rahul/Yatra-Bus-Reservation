import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

/**
 * Generates and downloads a styled bus ticket PDF
 * @param {Object} ticket - ticket data from API or booking response
 */
export function generateTicketPDF(ticket) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()

  // ── Background ────────────────────────────────────────────────────────
  doc.setFillColor(12, 11, 20)
  doc.rect(0, 0, W, H, 'F')

  // ── Purple header band ────────────────────────────────────────────────
  doc.setFillColor(108, 99, 255)
  doc.rect(0, 0, W, 28, 'F')

  // ── Header gradient strip (accent) ────────────────────────────────────
  doc.setFillColor(255, 101, 132)
  doc.rect(0, 26, W, 2, 'F')

  // ── Brand ─────────────────────────────────────────────────────────────
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('yatra.in', W / 2, 14, { align: 'center' })

  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(210, 207, 255)
  doc.text('INDIA\'S TRUSTED BUS RESERVATION PLATFORM', W / 2, 20, { align: 'center' })

  // ── TICKET CONFIRMED badge ────────────────────────────────────────────
  doc.setFillColor(34, 197, 94)
  doc.roundedRect(W / 2 - 22, 31, 44, 8, 2, 2, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(7.5)
  doc.setFont('helvetica', 'bold')
  doc.text('TICKET CONFIRMED', W / 2, 36.2, { align: 'center' })

  // ── Ticket ID ─────────────────────────────────────────────────────────
  const ticketId = String(ticket.id || ticket._id || '').slice(-8).toUpperCase()
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(150, 145, 190)
  doc.text(`TICKET ID: #${ticketId}`, W / 2, 44, { align: 'center' })

  // ── Route display ─────────────────────────────────────────────────────
  const fromCity = ticket.from || ticket.busFrom || '—'
  const toCity   = ticket.to   || ticket.busTo   || '—'

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(fromCity, 18, 57)
  doc.text(toCity, W - 18, 57, { align: 'right' })

  doc.setTextColor(255, 101, 132)
  doc.setFontSize(11)
  doc.text('TO', W / 2, 57.2, { align: 'center' })

  doc.setTextColor(150, 145, 190)
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  doc.text('FROM', 18, 61)
  doc.text('TO', W - 18, 61, { align: 'right' })

  // ── Dashed separator ─────────────────────────────────────────────────
  doc.setDrawColor(60, 55, 90)
  doc.setLineWidth(0.3)
  doc.setLineDashPattern([1.5, 1.5], 0)
  doc.line(14, 65, W - 14, 65)
  doc.setLineDashPattern([], 0)

  // ── Details table ─────────────────────────────────────────────────────
  const rows = [
    ['Bus Name',       ticket.busName    || ticket.name || '—'],
    ['Bus Number',     ticket.busNumber  || '—'],
    ['Passenger',      ticket.passengerName || ticket.userName || '—'],
    ['Date of Travel', ticket.dateOfDeparture || '—'],
    ['Date Booked',    ticket.dateOfBooking   || new Date().toISOString().split('T')[0]],
    ['Seats Booked',   String(ticket.numberOfSeatsBooked || ticket.seats || 1)],
    ['Status',         ticket.status || 'BOOKED'],
  ]

  autoTable(doc, {
    startY: 68,
    head: [],
    body: rows,
    theme: 'plain',
    margin: { left: 14, right: 14 },
    styles: {
      fontSize: 9,
      cellPadding: { top: 3.5, bottom: 3.5, left: 0, right: 0 },
      textColor: [220, 218, 240],
      lineColor: [40, 38, 65],
      lineWidth: 0.2,
    },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: [150, 145, 190], cellWidth: 38 },
      1: { textColor: [230, 228, 255] },
    },
    alternateRowStyles: { fillColor: [20, 18, 35] },
    rowStyles: { fillColor: [15, 13, 26] },
  })

  // ── Total cost highlight ──────────────────────────────────────────────
  const finalY = (doc.lastAutoTable?.finalY || 135) + 5
  doc.setFillColor(108, 99, 255, 0.15)
  doc.setDrawColor(108, 99, 255)
  doc.setLineWidth(0.4)
  doc.roundedRect(14, finalY, W - 28, 14, 2, 2, 'FD')

  doc.setTextColor(180, 175, 255)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text('TOTAL AMOUNT PAID', 20, finalY + 6)

  doc.setTextColor(34, 197, 94)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(ticket.cost > 0 ? `Rs. ${ticket.cost}` : 'FREE', W - 20, finalY + 8, { align: 'right' })

  // ── Footer ────────────────────────────────────────────────────────────
  doc.setFillColor(20, 18, 35)
  doc.rect(0, H - 18, W, 18, 'F')

  doc.setTextColor(100, 95, 140)
  doc.setFontSize(6.5)
  doc.setFont('helvetica', 'normal')
  doc.text('This is a computer-generated ticket. No signature required.', W / 2, H - 11, { align: 'center' })
  doc.text('yatra.in | India\'s Most Trusted Bus Platform', W / 2, H - 6, { align: 'center' })

  // ── Download ──────────────────────────────────────────────────────────
  const fileName = `yatra-ticket-${ticketId || Date.now()}.pdf`
  doc.save(fileName)
}
