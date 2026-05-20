package com.ims.service;

import com.ims.model.AuditLog;
import com.ims.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Handles ONLY saving and querying audit logs.
 * NEVER calls ProductService — avoids circular dependency.
 */
@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Transactional
    public void log(Long productId, String productName, String changedBy,
                    String fieldChanged, String oldValue, String newValue, String action) {
        AuditLog entry = new AuditLog();
        entry.setProductId(productId);
        entry.setProductName(productName);
        entry.setChangedBy(changedBy);
        entry.setFieldChanged(fieldChanged);
        entry.setOldValue(oldValue);
        entry.setNewValue(newValue);
        entry.setAction(action);
        auditLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAllByOrderByChangedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getLogsByProduct(Long productId) {
        return auditLogRepository.findByProductIdOrderByChangedAtDesc(productId);
    }
}
