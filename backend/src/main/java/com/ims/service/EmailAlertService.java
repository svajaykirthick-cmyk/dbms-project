package com.ims.service;

import com.ims.model.Product;
import com.ims.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.List;

/**
 * Runs every morning at 8 AM and sends a professional HTML email
 * to the admin if any products are running low on stock.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailAlertService {

    private final JavaMailSender mailSender;
    private final ProductRepository productRepository;

    @Value("${admin.email}")
    private String adminEmail;

    @Value("${spring.mail.username}")
    private String fromEmail;

    // Runs daily at 8:00 AM (cron: second minute hour day month weekday)
    @Scheduled(cron = "0 0 8 * * *")
    public void sendLowStockAlert() {
        List<Product> lowStockProducts = productRepository.findLowStockProducts();

        if (lowStockProducts.isEmpty()) {
            log.info("[EmailAlert] No low-stock products found. No email sent.");
            return;
        }

        log.info("[EmailAlert] Found {} low-stock products. Sending alert to {}", lowStockProducts.size(), adminEmail);

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(adminEmail);
            helper.setSubject("⚠️ AJ-Node — Low Stock Alert (" + lowStockProducts.size() + " items)");
            helper.setText(buildEmailHtml(lowStockProducts), true);

            mailSender.send(message);
            log.info("[EmailAlert] Low stock alert sent successfully.");
        } catch (MessagingException e) {
            log.error("[EmailAlert] Failed to send email: {}", e.getMessage());
        }
    }

    /**
     * Builds a professional HTML email body with a styled product table
     */
    private String buildEmailHtml(List<Product> products) {
        StringBuilder sb = new StringBuilder();
        sb.append("""
                <!DOCTYPE html>
                <html>
                <head>
                  <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; padding: 0; }
                    .container { max-width: 680px; margin: 30px auto; background: #1e293b; border-radius: 12px; overflow: hidden; }
                    .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); padding: 28px 32px; }
                    .header h1 { margin: 0; font-size: 24px; color: white; }
                    .header p { margin: 4px 0 0; color: #bfdbfe; font-size: 14px; }
                    .body { padding: 28px 32px; }
                    .alert-box { background: #7c2d12; border-left: 4px solid #f97316; border-radius: 6px; padding: 14px 18px; margin-bottom: 20px; }
                    .alert-box p { margin: 0; color: #fed7aa; font-size: 14px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
                    th { background: #334155; color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; padding: 10px 14px; text-align: left; }
                    td { padding: 10px 14px; border-bottom: 1px solid #334155; font-size: 14px; }
                    tr:hover td { background: #1e3a5f; }
                    .qty-badge { display: inline-block; padding: 2px 10px; border-radius: 20px; font-weight: bold; font-size: 13px; }
                    .low { background: #7c2d12; color: #fca5a5; }
                    .footer { padding: 18px 32px; background: #0f172a; text-align: center; color: #475569; font-size: 12px; }
                    .logo { color: #3b82f6; font-weight: bold; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="header">
                      <h1>⚠️ Low Stock Alert</h1>
                      <p>The following products need immediate restocking</p>
                    </div>
                    <div class="body">
                      <div class="alert-box">
                        <p>🔔 <strong>""");
        sb.append(products.size()).append(" product(s)</strong> are below their minimum stock threshold.</p>\n");
        sb.append("""
                      </div>
                      <table>
                        <thead>
                          <tr>
                            <th>Product Name</th>
                            <th>SKU</th>
                            <th>Category</th>
                            <th>Current Qty</th>
                            <th>Min Threshold</th>
                          </tr>
                        </thead>
                        <tbody>
                """);

        for (Product p : products) {
            sb.append("<tr>")
              .append("<td>").append(p.getName()).append("</td>")
              .append("<td style='color:#94a3b8'>").append(p.getSku()).append("</td>")
              .append("<td>").append(p.getCategory()).append("</td>")
              .append("<td><span class='qty-badge low'>").append(p.getQuantity()).append("</span></td>")
              .append("<td style='color:#94a3b8'>").append(p.getLowStockThreshold()).append("</td>")
              .append("</tr>\n");
        }

        sb.append("""
                        </tbody>
                      </table>
                    </div>
                    <div class="footer">
                      <p>This is an automated alert from <span class="logo">AJ-Node</span>. Please log in to restock these items.</p>
                    </div>
                  </div>
                </body>
                </html>
                """);
        return sb.toString();
    }
}
