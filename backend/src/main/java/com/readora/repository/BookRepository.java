package com.readora.repository;

import com.readora.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    List<Book> findByBookTitleContainingIgnoreCase(String title);
    List<Book> findByCategoryIgnoreCase(String category);
    List<Book> findByAvailabilityStatus(String status);
}

