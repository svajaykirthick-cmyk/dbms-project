package com.ims.controller;

import com.ims.model.AuditLog;
import com.ims.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;

    // All recent audit events (newest first) — for Activity Log page
    @GetMapping
    public ResponseEntity<List<AuditLog>> getAllLogs() {
        return ResponseEntity.ok(auditLogService.getAllLogs());
    }

    // All audit events for a single product — for Product History view
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<AuditLog>> getLogsByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(auditLogService.getLogsByProduct(productId));
    }
}
