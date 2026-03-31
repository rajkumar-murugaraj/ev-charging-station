package com.evcharging.service;

import com.evcharging.entity.Booking;
import com.evcharging.exception.ResourceNotFoundException;
import com.evcharging.repository.BookingRepository;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.opencsv.CSVWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.awt.*;
import java.io.ByteArrayOutputStream;
import java.io.OutputStreamWriter;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExportService {
    private final BookingRepository bookingRepository;
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    public byte[] exportBookingsCSV(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return writeCsv(bookings);
    }

    public byte[] exportStationBookingsCSV(Long stationId) {
        List<Booking> bookings = bookingRepository.findByStationIdOrderByCreatedAtDesc(stationId);
        return writeCsv(bookings);
    }

    private byte[] writeCsv(List<Booking> bookings) {
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            CSVWriter writer = new CSVWriter(new OutputStreamWriter(out));
            writer.writeNext(new String[]{"ID", "Station", "Slot", "Start", "End", "Amount", "Status", "Created"});
            for (Booking b : bookings) {
                writer.writeNext(new String[]{
                        b.getId().toString(), b.getStation().getName(), b.getSlot().getSlotNumber(),
                        b.getStartTime().format(FMT), b.getEndTime().format(FMT),
                        b.getTotalAmount().toPlainString(), b.getStatus().name(), b.getCreatedAt().format(FMT)
                });
            }
            writer.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate CSV", e);
        }
    }

    public byte[] generateInvoicePDF(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", bookingId));
        try {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            Document doc = new Document(PageSize.A4);
            PdfWriter.getInstance(doc, out);
            doc.open();

            Font titleFont = new Font(Font.HELVETICA, 20, Font.BOLD, new Color(16, 185, 129));
            Font headerFont = new Font(Font.HELVETICA, 12, Font.BOLD);
            Font normalFont = new Font(Font.HELVETICA, 10, Font.NORMAL);

            doc.add(new Paragraph("EV Charging Invoice", titleFont));
            doc.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(2);
            table.setWidthPercentage(100);
            addCell(table, "Invoice #", headerFont);
            addCell(table, "INV-" + booking.getId(), normalFont);
            addCell(table, "Station", headerFont);
            addCell(table, booking.getStation().getName(), normalFont);
            addCell(table, "Slot", headerFont);
            addCell(table, booking.getSlot().getSlotNumber(), normalFont);
            addCell(table, "Customer", headerFont);
            addCell(table, booking.getUser().getName(), normalFont);
            addCell(table, "Start Time", headerFont);
            addCell(table, booking.getStartTime().format(FMT), normalFont);
            addCell(table, "End Time", headerFont);
            addCell(table, booking.getEndTime().format(FMT), normalFont);
            addCell(table, "Status", headerFont);
            addCell(table, booking.getStatus().name(), normalFont);
            addCell(table, "Total Amount", headerFont);
            addCell(table, "\u20B9 " + booking.getTotalAmount().toPlainString(), new Font(Font.HELVETICA, 12, Font.BOLD));
            doc.add(table);

            doc.close();
            return out.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF", e);
        }
    }

    private void addCell(PdfPTable table, String text, Font font) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setPadding(8);
        cell.setBorderColor(new Color(229, 231, 235));
        table.addCell(cell);
    }
}
