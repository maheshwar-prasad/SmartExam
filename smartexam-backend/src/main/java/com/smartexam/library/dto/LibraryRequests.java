package com.smartexam.library.dto;
import jakarta.validation.constraints.*; import java.math.BigDecimal; import java.time.LocalDate;
public final class LibraryRequests {
 private LibraryRequests(){}
 public record CategoryRequest(@NotBlank @Size(max=100) String name,@NotBlank @Size(max=30) String code,String description){}
 public record PersonRequest(@NotBlank @Size(max=150) String name,String email,String phone,String address){}
 public record BookRequest(@NotBlank @Size(max=250) String title,String isbn,@NotBlank String accessionNumber,
   Long categoryId,Long authorId,Long publisherId,String edition,Integer publicationYear,String shelfLocation,
   @NotNull @Min(1) Integer totalCopies,BigDecimal price,String description){}
 public record IssueRequest(@NotNull Long bookId,@NotNull Long memberId,@NotBlank String memberName,
   @NotNull String memberType,@NotNull LocalDate issueDate,@NotNull LocalDate dueDate){}
 public record ReturnRequest(@NotNull Long loanId,LocalDate returnDate){}
 public record ReservationRequest(@NotNull Long bookId,@NotNull Long memberId,@NotBlank String memberName,
   @NotNull String memberType,LocalDate expiresOn){}
 public record FinePaymentRequest(@NotNull @DecimalMin("0.01") BigDecimal amount){}
}
