package com.ims.repository;

import com.ims.model.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    // Get all logs for a specific product, newest first
    List<AuditLog> findByProductIdOrderByChangedAtDesc(Long productId);

    // Get all logs, newest first (for the Activity Log page)
    List<AuditLog> findAllByOrderByChangedAtDesc();
}
