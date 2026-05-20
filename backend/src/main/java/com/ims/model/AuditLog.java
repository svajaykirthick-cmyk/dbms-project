package com.ims.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Records every significant change to a product.
 * Powers the "Activity Log" page in the frontend.
 */
@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long productId;

    @Column(nullable = false)
    private String productName;

    // The user who made the change (username)
    @Column(nullable = false)
    private String changedBy;

    // e.g. "quantity", "price", "isDeleted"
    @Column(nullable = false)
    private String fieldChanged;

    @Column
    private String oldValue;

    @Column
    private String newValue;

    // "UPDATE", "DELETE", "RESTORE", "CREATE"
    @Column(nullable = false)
    private String action;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime changedAt;
}
