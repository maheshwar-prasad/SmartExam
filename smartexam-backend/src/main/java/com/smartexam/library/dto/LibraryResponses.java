package com.smartexam.library.dto;
import java.math.BigDecimal; import java.time.LocalDate; import java.time.LocalDateTime;
public final class LibraryResponses {
 private LibraryResponses(){}
 public record CategoryResponse(Long id,String name,String code,String description){}
 public record PersonResponse(Long id,String name,String email,String phone,String address){}
 public record BookResponse(Long id,String title,String isbn,String accessionNumber,Long categoryId,String categoryName,
   Long authorId,String authorName,Long publisherId,String publisherName,String edition,Integer publicationYear,
   String shelfLocation,Integer totalCopies,Integer availableCopies,BigDecimal price,String description){}
 public record LoanResponse(Long id,Long bookId,String bookTitle,String memberType,Long memberId,String memberName,
   LocalDate issueDate,LocalDate dueDate,LocalDate returnDate,String status){}
 public record ReservationResponse(Long id,Long bookId,String bookTitle,String memberType,Long memberId,String memberName,
   LocalDate reservedOn,LocalDate expiresOn,String status){}
 public record FineResponse(Long id,Long loanId,String memberName,String bookTitle,Integer daysOverdue,
   BigDecimal fineAmount,BigDecimal paidAmount,BigDecimal balance,String status){}
 public record ReportResponse(long totalBooks,long totalCopies,long availableCopies,long issuedBooks,
   long overdueBooks,long activeReservations,long unpaidFines,BigDecimal outstandingFineAmount){}
}
