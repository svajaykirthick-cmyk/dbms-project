package com.ims.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password; // Always BCrypt hashed

    // "ROLE_ADMIN" = full access (Superuser)
    // "ROLE_USER"  = operator access (View + Edit stock only)
    @Column(nullable = false)
    private String role = "ROLE_USER";
}
