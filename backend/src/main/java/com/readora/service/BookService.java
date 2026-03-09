package com.readora.service;

import com.readora.exception.BookNotFoundException;
import com.readora.model.Book;
import com.readora.repository.BookRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class BookService {

    private final BookRepository repo;

    public BookService(BookRepository repo) {
        this.repo = repo;
    }

    public List<Book> getAllBooks() {
        return repo.findAll();
    }

    public Book getBookById(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new BookNotFoundException("Book not found with ID: " + id));
    }

    public Book addBook(Book book) {
        return repo.save(book);
    }

    public Book updateBook(Long id, Book updated) {
        Book existing = getBookById(id);
        existing.setBookTitle(updated.getBookTitle());
        existing.setAuthorName(updated.getAuthorName());
        existing.setCategory(updated.getCategory());
        existing.setIsbnNumber(updated.getIsbnNumber());
        existing.setPublishedYear(updated.getPublishedYear());
        existing.setAvailabilityStatus(updated.getAvailabilityStatus());
        return repo.save(existing);
    }

    public void deleteBook(Long id) {
        if (!repo.existsById(id)) throw new BookNotFoundException("Book not found with ID: " + id);
        repo.deleteById(id);
    }

    public List<Book> searchByTitle(String title) {
        return repo.findByBookTitleContainingIgnoreCase(title);
    }

    public List<Book> filterByCategory(String category) {
        return repo.findByCategoryIgnoreCase(category);
    }

    public List<Book> filterByStatus(String status) {
        return repo.findByAvailabilityStatus(status);
    }

    public Book updateStatus(Long id, String status) {
        Book book = getBookById(id);
        book.setAvailabilityStatus(status);
        return repo.save(book);
    }
}

