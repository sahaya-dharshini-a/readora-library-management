package com.readora.controller;

import com.readora.model.Book;
import com.readora.service.BookService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = "*")   // Allow all origins for frontend dev
public class BookController {

    private final BookService service;

    public BookController(BookService service) {
        this.service = service;
    }

    // GET all books
    @GetMapping
    public ResponseEntity<List<Book>> getAllBooks() {
        return ResponseEntity.ok(service.getAllBooks());
    }

    // GET single book
    @GetMapping("/{id}")
    public ResponseEntity<Book> getBook(@PathVariable Long id) {
        return ResponseEntity.ok(service.getBookById(id));
    }

    // POST create book
    @PostMapping
    public ResponseEntity<Book> addBook(@Valid @RequestBody Book book) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addBook(book));
    }

    // PUT update book
    @PutMapping("/{id}")
    public ResponseEntity<Book> updateBook(@PathVariable Long id,
                                           @Valid @RequestBody Book book) {
        return ResponseEntity.ok(service.updateBook(id, book));
    }

    // DELETE book
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id) {
        service.deleteBook(id);
        return ResponseEntity.noContent().build();
    }

    // GET search by title
    @GetMapping("/search")
    public ResponseEntity<List<Book>> search(@RequestParam String title) {
        return ResponseEntity.ok(service.searchByTitle(title));
    }

    // GET filter by category
    @GetMapping("/category/{category}")
    public ResponseEntity<List<Book>> byCategory(@PathVariable String category) {
        return ResponseEntity.ok(service.filterByCategory(category));
    }

    // GET filter by status
    @GetMapping("/status/{status}")
    public ResponseEntity<List<Book>> byStatus(@PathVariable String status) {
        return ResponseEntity.ok(service.filterByStatus(status));
    }

    // PATCH toggle status
    @PatchMapping("/{id}/status")
    public ResponseEntity<Book> updateStatus(@PathVariable Long id,
                                             @RequestParam String status) {
        return ResponseEntity.ok(service.updateStatus(id, status));
    }
}

