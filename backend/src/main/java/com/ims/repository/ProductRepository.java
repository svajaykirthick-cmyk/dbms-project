package com.ims.repository;

import com.ims.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findBySku(String sku);
    boolean existsBySku(String sku);

    // Bypasses @SQLRestriction to find deleted products for the "Trash" page
    @Query("SELECT p FROM Product p WHERE p.isDeleted = true")
    List<Product> findAllDeleted();

    // Bypasses @SQLRestriction to find a product by ID even if deleted (for restore)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdIgnoreDeleted(Long id);

    // For dashboard: top N most expensive active products
    List<Product> findTop5ByOrderByPriceDesc();

    // For dashboard: stock added within date range
    @Query("SELECT p FROM Product p WHERE p.createdAt BETWEEN :from AND :to")
    List<Product> findByCreatedAtBetween(LocalDateTime from, LocalDateTime to);

    // Low stock products for email alerts
    @Query("SELECT p FROM Product p WHERE p.quantity <= p.lowStockThreshold AND p.isDeleted = false")
    List<Product> findLowStockProducts();
}
