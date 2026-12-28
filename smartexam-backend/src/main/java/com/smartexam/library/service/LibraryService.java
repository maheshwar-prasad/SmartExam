package com.smartexam.library.service;
import com.smartexam.library.dto.LibraryRequests.*; import com.smartexam.library.dto.LibraryResponses.*; import java.util.List; import java.time.LocalDate;
public interface LibraryService {
 List<CategoryResponse> categories(); CategoryResponse saveCategory(CategoryRequest r); CategoryResponse updateCategory(Long id,CategoryRequest r); void deleteCategory(Long id);
 List<PersonResponse> authors(); PersonResponse saveAuthor(PersonRequest r); PersonResponse updateAuthor(Long id,PersonRequest r); void deleteAuthor(Long id);
 List<PersonResponse> publishers(); PersonResponse savePublisher(PersonRequest r); PersonResponse updatePublisher(Long id,PersonRequest r); void deletePublisher(Long id);
 List<BookResponse> books(String search); BookResponse saveBook(BookRequest r); BookResponse updateBook(Long id,BookRequest r); void deleteBook(Long id);
 List<LoanResponse> loans(String status); LoanResponse issue(IssueRequest r); LoanResponse returnBook(ReturnRequest r);
 List<ReservationResponse> reservations(); ReservationResponse reserve(ReservationRequest r); void cancelReservation(Long id);
 List<FineResponse> fines(String status); FineResponse payFine(Long id, java.math.BigDecimal amount); FineResponse waiveFine(Long id);
 ReportResponse report(LocalDate from,LocalDate to);
}
