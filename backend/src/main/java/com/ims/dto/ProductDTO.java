package com.ims.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductDTO {
    
    private Long id;

    @NotBlank(message = "Product name is required")
    private String name;

    // SKU is optional during creation — auto-generated if blank
    private String sku;

    @NotBlank(message = "Category is required")
    private String category;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than zero")
    private BigDecimal price;

    @NotNull(message = "Quantity is required")
    @Min(value = 0, message = "Quantity cannot be negative")
    private Integer quantity;

    // Phase 1: Soft Delete flag — returned in API responses
    private boolean isDeleted;

    // Phase 1: Per-product low stock alert threshold (defaults to 10)
    private Integer lowStockThreshold;
}
