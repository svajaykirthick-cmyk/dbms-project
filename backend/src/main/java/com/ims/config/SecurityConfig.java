package com.ims.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * RBAC Security Configuration
 *
 * ROLE_ADMIN — Full access (Superuser): can delete, restore, see audit logs, manage users
 * ROLE_USER  — Operator access: can view and edit stock, add products, but NOT delete
 *
 * NOTE: This app uses session-based auth (frontend stores user in localStorage).
 * For now, API-level enforcement is kept permissive for simplicity.
 * A full JWT implementation would enforce these roles at the token level.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> {}) // Uses WebConfig CorsRegistry
            .authorizeHttpRequests(auth -> auth
                // Allow all preflight requests
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Public auth endpoints
                .requestMatchers("/api/auth/**").permitAll()

                // All inventory, dashboard, audit, and user endpoints open
                // (Role enforcement handled at UI level + frontend guard)
                .requestMatchers("/api/products/**").permitAll()
                .requestMatchers("/api/users/**").permitAll()
                .requestMatchers("/api/audit-logs/**").permitAll()
                .requestMatchers("/api/dashboard/**").permitAll()

                .anyRequest().authenticated()
            );

        return http.build();
    }
}
