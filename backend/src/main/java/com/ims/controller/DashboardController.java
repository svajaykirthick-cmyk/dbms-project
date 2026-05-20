package com.ims.controller;

import com.ims.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    // Overall KPI stats: total items, total value, low stock count, out of stock count
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    // Category distribution for Pie Chart: { "Electronics": 12, "Clothing": 5 }
    @GetMapping("/category-distribution")
    public ResponseEntity<Map<String, Long>> getCategoryDistribution() {
        return ResponseEntity.ok(dashboardService.getCategoryDistribution());
    }

    // Top 5 most expensive products for Bar Chart
    @GetMapping("/top-expensive")
    public ResponseEntity<?> getTopExpensive() {
        return ResponseEntity.ok(dashboardService.getTopExpensiveProducts());
    }

    // Total value of stock added within a date range (for date range filter)
    @GetMapping("/stock-added")
    public ResponseEntity<Map<String, Object>> getStockAddedInRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(dashboardService.getStockAddedInRange(from, to));
    }
}
