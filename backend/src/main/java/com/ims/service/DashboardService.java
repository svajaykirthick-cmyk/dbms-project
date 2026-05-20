package com.ims.service;

import com.ims.dto.ProductDTO;
import com.ims.model.Product;
import com.ims.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProductRepository productRepository;
    private final ProductService productService;

    @Transactional(readOnly = true)
    public Map<String, Object> getStats() {
        List<Product> products = productRepository.findAll();

        long totalProducts = products.size();
        BigDecimal totalValue = products.stream()
                .map(p -> p.getPrice().multiply(BigDecimal.valueOf(p.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        long outOfStock = products.stream().filter(p -> p.getQuantity() == 0).count();
        long lowStock = products.stream()
                .filter(p -> p.getQuantity() > 0 && p.getQuantity() <= p.getLowStockThreshold())
                .count();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalProducts", totalProducts);
        stats.put("totalValue", totalValue);
        stats.put("outOfStock", outOfStock);
        stats.put("lowStock", lowStock);
        return stats;
    }

    @Transactional(readOnly = true)
    public Map<String, Long> getCategoryDistribution() {
        List<Product> products = productRepository.findAll();
        return products.stream()
                .collect(Collectors.groupingBy(Product::getCategory, Collectors.counting()));
    }

    @Transactional(readOnly = true)
    public List<ProductDTO> getTopExpensiveProducts() {
        return productRepository.findTop5ByOrderByPriceDesc().stream()
                .map(productService::mapToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getStockAddedInRange(LocalDate from, LocalDate to) {
        LocalDateTime fromDt = from.atStartOfDay();
        LocalDateTime toDt = to.plusDays(1).atStartOfDay();

        List<Product> products = productRepository.findByCreatedAtBetween(fromDt, toDt);

        BigDecimal totalValue = products.stream()
                .map(p -> p.getPrice().multiply(BigDecimal.valueOf(p.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("from", from.toString());
        result.put("to", to.toString());
        result.put("productsAdded", products.size());
        result.put("totalValueAdded", totalValue);
        return result;
    }
}
