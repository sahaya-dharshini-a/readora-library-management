package com.readora.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Entity
@Table(name = "books")
@Data
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Book title is required")
    @Size(max = 200, message = "Title must be under 200 characters")
    @Column(nullable = false)
    private String bookTitle;

    @NotBlank(message = "Author name is required")
    @Size(max = 150)
    @Column(nullable = false)
    private String authorName;

    @NotBlank(message = "Category is required")
    @Column(nullable = false)
    private String category;

    @NotBlank(message = "ISBN number is required")
    @Column(nullable = false, unique = true)
    private String isbnNumber;

    private Integer publishedYear;

    @Column(nullable = false)
    private String availabilityStatus = "Available"; // Available | Issued

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}

