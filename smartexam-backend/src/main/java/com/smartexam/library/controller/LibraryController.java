package com.smartexam.library.controller;
import com.smartexam.library.dto.LibraryRequests.*; import com.smartexam.library.dto.LibraryResponses.*;
import com.smartexam.library.service.LibraryService; import jakarta.validation.Valid; import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat; import org.springframework.http.HttpStatus; import org.springframework.web.bind.annotation.*;
import java.time.LocalDate; import java.util.List; import java.math.BigDecimal;
@RestController @RequestMapping("/api/v1/library") @RequiredArgsConstructor
public class LibraryController {
 private final LibraryService service;
 @GetMapping("/categories") public List<CategoryResponse> categories(){return service.categories();}
 @PostMapping("/categories") @ResponseStatus(HttpStatus.CREATED) public CategoryResponse createCategory(@Valid @RequestBody CategoryRequest r){return service.saveCategory(r);}
 @PutMapping("/categories/{id}") public CategoryResponse updateCategory(@PathVariable Long id,@Valid @RequestBody CategoryRequest r){return service.updateCategory(id,r);}
 @DeleteMapping("/categories/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteCategory(@PathVariable Long id){service.deleteCategory(id);}
 @GetMapping("/authors") public List<PersonResponse> authors(){return service.authors();}
 @PostMapping("/authors") @ResponseStatus(HttpStatus.CREATED) public PersonResponse createAuthor(@Valid @RequestBody PersonRequest r){return service.saveAuthor(r);}
 @PutMapping("/authors/{id}") public PersonResponse updateAuthor(@PathVariable Long id,@Valid @RequestBody PersonRequest r){return service.updateAuthor(id,r);}
 @DeleteMapping("/authors/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteAuthor(@PathVariable Long id){service.deleteAuthor(id);}
 @GetMapping("/publishers") public List<PersonResponse> publishers(){return service.publishers();}
 @PostMapping("/publishers") @ResponseStatus(HttpStatus.CREATED) public PersonResponse createPublisher(@Valid @RequestBody PersonRequest r){return service.savePublisher(r);}
 @PutMapping("/publishers/{id}") public PersonResponse updatePublisher(@PathVariable Long id,@Valid @RequestBody PersonRequest r){return service.updatePublisher(id,r);}
 @DeleteMapping("/publishers/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deletePublisher(@PathVariable Long id){service.deletePublisher(id);}
 @GetMapping("/books") public List<BookResponse> books(@RequestParam(required=false) String search){return service.books(search);}
 @PostMapping("/books") @ResponseStatus(HttpStatus.CREATED) public BookResponse createBook(@Valid @RequestBody BookRequest r){return service.saveBook(r);}
 @PutMapping("/books/{id}") public BookResponse updateBook(@PathVariable Long id,@Valid @RequestBody BookRequest r){return service.updateBook(id,r);}
 @DeleteMapping("/books/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteBook(@PathVariable Long id){service.deleteBook(id);}
 @GetMapping("/issues") public List<LoanResponse> issues(@RequestParam(required=false) String status){return service.loans(status);}
 @PostMapping("/issues") @ResponseStatus(HttpStatus.CREATED) public LoanResponse issue(@Valid @RequestBody IssueRequest r){return service.issue(r);}
 @PostMapping("/returns") public LoanResponse returnBook(@Valid @RequestBody ReturnRequest r){return service.returnBook(r);}
 @GetMapping("/reservations") public List<ReservationResponse> reservations(){return service.reservations();}
 @PostMapping("/reservations") @ResponseStatus(HttpStatus.CREATED) public ReservationResponse reserve(@Valid @RequestBody ReservationRequest r){return service.reserve(r);}
 @DeleteMapping("/reservations/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void cancelReservation(@PathVariable Long id){service.cancelReservation(id);}
 @GetMapping("/fines") public List<FineResponse> fines(@RequestParam(required=false) String status){return service.fines(status);}
 @PostMapping("/fines/{id}/payments") public FineResponse payFine(@PathVariable Long id,@Valid @RequestBody FinePaymentRequest r){return service.payFine(id,r.amount());}
 @PostMapping("/fines/{id}/waive") public FineResponse waiveFine(@PathVariable Long id){return service.waiveFine(id);}
 @GetMapping("/reports/summary") public ReportResponse report(@RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate from,@RequestParam(required=false) @DateTimeFormat(iso=DateTimeFormat.ISO.DATE) LocalDate to){return service.report(from,to);}
}
