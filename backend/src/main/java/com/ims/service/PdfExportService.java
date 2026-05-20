package com.ims.service;

import com.ims.model.Product;
import com.ims.repository.ProductRepository;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.colors.DeviceRgb;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.*;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PdfExportService {

    private final ProductRepository productRepository;

    private static final DeviceRgb HEADER_COLOR = new DeviceRgb(15, 23, 42);   // slate-900
    private static final DeviceRgb ROW_ODD = new DeviceRgb(30, 41, 59);        // slate-800
    private static final DeviceRgb ROW_EVEN = new DeviceRgb(51, 65, 85);       // slate-700
    private static final DeviceRgb ACCENT = new DeviceRgb(59, 130, 246);       // blue-500

    public byte[] generateInventoryReport() {
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter writer = new PdfWriter(out);
            PdfDocument pdf = new PdfDocument(writer);
            Document document = new Document(pdf);
            document.setMargins(36, 36, 36, 36);

            // ── Title Section ─────────────────────────────────────────────
            Paragraph title = new Paragraph("AJ-Node — Inventory Report")
                    .setFontSize(24)
                    .setBold()
                    .setFontColor(ACCENT)
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(title);

            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a"));
            Paragraph subtitle = new Paragraph("Generated: " + timestamp)
                    .setFontSize(10)
                    .setFontColor(ColorConstants.GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(20);
            document.add(subtitle);

            // ── Summary Stats ─────────────────────────────────────────────
            List<Product> products = productRepository.findAll();
            long totalItems = products.size();
            double totalValue = products.stream()
                    .mapToDouble(p -> p.getPrice().doubleValue() * p.getQuantity())
                    .sum();
            long lowStockCount = products.stream()
                    .filter(p -> p.getQuantity() > 0 && p.getQuantity() <= p.getLowStockThreshold())
                    .count();
            long outOfStockCount = products.stream().filter(p -> p.getQuantity() == 0).count();

            Table statsTable = new Table(UnitValue.createPercentArray(new float[]{1, 1, 1, 1}))
                    .useAllAvailableWidth()
                    .setMarginBottom(20);
            addStatCell(statsTable, "Total Items", String.valueOf(totalItems));
            addStatCell(statsTable, "Total Value", String.format("$%.2f", totalValue));
            addStatCell(statsTable, "Low Stock", String.valueOf(lowStockCount));
            addStatCell(statsTable, "Out of Stock", String.valueOf(outOfStockCount));
            document.add(statsTable);

            // ── Product Table ─────────────────────────────────────────────
            Table table = new Table(UnitValue.createPercentArray(new float[]{0.5f, 2.5f, 1.5f, 1.5f, 1f, 1f}))
                    .useAllAvailableWidth();

            // Header row
            String[] headers = {"#", "Product Name", "SKU", "Category", "Price", "Qty"};
            for (String h : headers) {
                Cell headerCell = new Cell()
                        .add(new Paragraph(h).setBold().setFontColor(ColorConstants.WHITE).setFontSize(10))
                        .setBackgroundColor(HEADER_COLOR)
                        .setPadding(8);
                table.addHeaderCell(headerCell);
            }

            // Data rows
            int rowNum = 1;
            for (Product p : products) {
                DeviceRgb rowColor = (rowNum % 2 == 0) ? ROW_ODD : ROW_EVEN;
                addProductRow(table, rowNum, p, rowColor);
                rowNum++;
            }

            document.add(table);

            // Footer
            Paragraph footer = new Paragraph("AJ-Node — Inventory Management System | Confidential")
                    .setFontSize(8)
                    .setFontColor(ColorConstants.GRAY)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginTop(20);
            document.add(footer);

            document.close();

        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF report", e);
        }

        return out.toByteArray();
    }

    private void addStatCell(Table table, String label, String value) {
        Cell cell = new Cell()
                .add(new Paragraph(label).setFontSize(9).setFontColor(ColorConstants.GRAY))
                .add(new Paragraph(value).setFontSize(16).setBold().setFontColor(ACCENT))
                .setBackgroundColor(ROW_ODD)
                .setPadding(12)
                .setTextAlignment(TextAlignment.CENTER);
        table.addCell(cell);
    }

    private void addProductRow(Table table, int rowNum, Product p, DeviceRgb bgColor) {
        String[] values = {
                String.valueOf(rowNum),
                p.getName(),
                p.getSku(),
                p.getCategory(),
                String.format("$%.2f", p.getPrice()),
                String.valueOf(p.getQuantity())
        };

        boolean isLowStock = p.getQuantity() <= p.getLowStockThreshold();

        for (String v : values) {
            Paragraph para = new Paragraph(v).setFontSize(9);
            if (isLowStock) para.setFontColor(new DeviceRgb(252, 165, 30)); // amber warning

            Cell cell = new Cell()
                    .add(para)
                    .setBackgroundColor(bgColor)
                    .setPadding(7);
            table.addCell(cell);
        }
    }
}
