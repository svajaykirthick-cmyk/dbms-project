package com.ims.service;

import com.ims.dto.ProductDTO;
import com.ims.model.Product;
import com.ims.repository.ProductRepository;
import com.opencsv.CSVReader;
import com.opencsv.CSVWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CsvImportExportService {

    private final ProductService productService;
    private final ProductRepository productRepository;

    /**
     * Parses uploaded CSV: expects header row: name,sku,category,price,quantity
     */
    public Map<String, Object> importFromCsv(MultipartFile file) {
        int imported = 0;
        int failed = 0;
        List<String> errors = new ArrayList<>();

        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
            String[] headers = reader.readNext(); // skip header row
            String[] row;
            int lineNumber = 1;

            while ((row = reader.readNext()) != null) {
                lineNumber++;
                try {
                    if (row.length < 5) {
                        errors.add("Line " + lineNumber + ": Not enough columns (expected 5: name,sku,category,price,quantity)");
                        failed++;
                        continue;
                    }

                    ProductDTO dto = new ProductDTO();
                    dto.setName(row[0].trim());
                    dto.setSku(row[1].trim().isEmpty() ? null : row[1].trim());
                    dto.setCategory(row[2].trim());
                    dto.setPrice(new BigDecimal(row[3].trim()));
                    dto.setQuantity(Integer.parseInt(row[4].trim()));

                    productService.createProduct(dto);
                    imported++;
                } catch (Exception e) {
                    errors.add("Line " + lineNumber + ": " + e.getMessage());
                    failed++;
                }
            }
        } catch (Exception e) {
            errors.add("Failed to read file: " + e.getMessage());
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("imported", imported);
        result.put("failed", failed);
        result.put("errors", errors);
        return result;
    }

    /**
     * Exports all active products as a CSV byte array
     */
    public byte[] exportToCsv() {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try (CSVWriter writer = new CSVWriter(new OutputStreamWriter(out))) {
            // Header
            writer.writeNext(new String[]{"ID", "Name", "SKU", "Category", "Price", "Quantity", "Low Stock Threshold", "Created At"});

            // Data rows
            for (Product p : productRepository.findAll()) {
                writer.writeNext(new String[]{
                        p.getId().toString(),
                        p.getName(),
                        p.getSku(),
                        p.getCategory(),
                        p.getPrice().toString(),
                        p.getQuantity().toString(),
                        String.valueOf(p.getLowStockThreshold()),
                        p.getCreatedAt() != null ? p.getCreatedAt().toString() : ""
                });
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to generate CSV export", e);
        }
        return out.toByteArray();
    }
}
