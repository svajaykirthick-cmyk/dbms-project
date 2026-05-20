package com.ims.service;

import com.ims.dto.ProductDTO;
import com.ims.exception.ResourceNotFoundException;
import com.ims.model.Product;
import com.ims.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final AuditLogService auditLogService; // No circular dependency: AuditLogService never calls ProductService

    @Transactional(readOnly = true)
    public List<ProductDTO> getAllProducts() {
        // @SQLRestriction on Product entity auto-filters isDeleted=false
        return productRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProductDTO getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToDTO(product);
    }

    @Transactional(readOnly = true)
    public java.util.Optional<ProductDTO> findBySku(String sku) {
        return productRepository.findBySku(sku).map(this::mapToDTO);
    }

    @Transactional(readOnly = true)
    public List<ProductDTO> getDeletedProducts() {
        return productRepository.findAllDeleted().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProductDTO createProduct(ProductDTO productDTO) {
        if (productDTO.getQuantity() < 0) {
            throw new IllegalArgumentException("Stock quantity cannot be negative");
        }

        String sku = productDTO.getSku();
        if (sku == null || sku.trim().isEmpty()) {
            sku = generateUniqueSku();
        } else if (productRepository.existsBySku(sku)) {
            throw new IllegalArgumentException("SKU already exists: " + sku);
        }

        Product product = new Product();
        product.setName(productDTO.getName());
        product.setSku(sku);
        product.setCategory(productDTO.getCategory());
        product.setPrice(productDTO.getPrice());
        product.setQuantity(productDTO.getQuantity());
        product.setDeleted(false);
        product.setLowStockThreshold(
            productDTO.getLowStockThreshold() != null ? productDTO.getLowStockThreshold() : 10
        );

        Product savedProduct = productRepository.save(product);

        // Audit: log creation
        auditLogService.log(savedProduct.getId(), savedProduct.getName(), "system",
                "product", null, savedProduct.getName(), "CREATE");

        return mapToDTO(savedProduct);
    }

    @Transactional
    public ProductDTO updateProduct(Long id, ProductDTO productDTO) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        if (productDTO.getQuantity() < 0) {
            throw new IllegalArgumentException("Stock quantity cannot be negative");
        }

        // Audit: track quantity changes
        if (!existing.getQuantity().equals(productDTO.getQuantity())) {
            auditLogService.log(existing.getId(), existing.getName(), "system",
                    "quantity", String.valueOf(existing.getQuantity()), String.valueOf(productDTO.getQuantity()), "UPDATE");
        }

        // Audit: track price changes
        if (existing.getPrice().compareTo(productDTO.getPrice()) != 0) {
            auditLogService.log(existing.getId(), existing.getName(), "system",
                    "price", existing.getPrice().toString(), productDTO.getPrice().toString(), "UPDATE");
        }

        // Audit: track name changes
        if (!existing.getName().equals(productDTO.getName())) {
            auditLogService.log(existing.getId(), existing.getName(), "system",
                    "name", existing.getName(), productDTO.getName(), "UPDATE");
        }

        // Handle SKU update
        String newSku = productDTO.getSku();
        if (newSku != null && !newSku.trim().isEmpty() && !newSku.equals(existing.getSku())) {
            if (productRepository.existsBySku(newSku)) {
                throw new IllegalArgumentException("SKU already exists: " + newSku);
            }
            existing.setSku(newSku);
        }

        existing.setName(productDTO.getName());
        existing.setCategory(productDTO.getCategory());
        existing.setPrice(productDTO.getPrice());
        existing.setQuantity(productDTO.getQuantity());
        if (productDTO.getLowStockThreshold() != null) {
            existing.setLowStockThreshold(productDTO.getLowStockThreshold());
        }

        Product updated = productRepository.save(existing);
        return mapToDTO(updated);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        // Soft delete — mark as deleted, don't remove from DB
        product.setDeleted(true);
        productRepository.save(product);

        auditLogService.log(product.getId(), product.getName(), "system",
                "isDeleted", "false", "true", "DELETE");
    }

    @Transactional
    public ProductDTO restoreProduct(Long id) {
        // Must use findByIdIgnoreDeleted since @SQLRestriction blocks normal findById
        Product product = productRepository.findByIdIgnoreDeleted(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        product.setDeleted(false);
        Product restored = productRepository.save(product);

        auditLogService.log(restored.getId(), restored.getName(), "system",
                "isDeleted", "true", "false", "RESTORE");

        return mapToDTO(restored);
    }

    private String generateUniqueSku() {
        String sku;
        do {
            sku = "PRD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        } while (productRepository.existsBySku(sku));
        return sku;
    }

    public ProductDTO mapToDTO(Product product) {
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setSku(product.getSku());
        dto.setCategory(product.getCategory());
        dto.setPrice(product.getPrice());
        dto.setQuantity(product.getQuantity());
        dto.setDeleted(product.isDeleted());
        dto.setLowStockThreshold(product.getLowStockThreshold());
        return dto;
    }
}
