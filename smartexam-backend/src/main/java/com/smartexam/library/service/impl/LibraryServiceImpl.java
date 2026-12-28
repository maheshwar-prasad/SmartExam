package com.smartexam.library.service.impl;

import com.smartexam.employee.repository.EmployeeRepository;
import com.smartexam.library.dto.LibraryRequests.*;
import com.smartexam.library.dto.LibraryResponses.*;
import com.smartexam.library.entity.*;
import com.smartexam.library.repository.*;
import com.smartexam.library.service.LibraryService;
import com.smartexam.organization.entity.Organization;
import com.smartexam.organization.repository.OrganizationRepository;
import com.smartexam.security.service.CurrentUserService;
import com.smartexam.student.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class LibraryServiceImpl implements LibraryService {
    private final CurrentUserService currentUser;
    private final OrganizationRepository organizations;
    private final LibraryCategoryRepository categories;
    private final LibraryAuthorRepository authors;
    private final LibraryPublisherRepository publishers;
    private final LibraryBookRepository books;
    private final LibraryLoanRepository loans;
    private final LibraryReservationRepository reservations;
    private final LibraryFineRepository fines;
    private final StudentRepository students;
    private final EmployeeRepository employees;

    private Long orgId() {
        return currentUser.getOrganizationId();
    }

    private Organization org() {
        return organizations.findById(orgId()).orElseThrow(() -> new IllegalStateException("Organization not found"));
    }

    private <T> T required(T value, String name) {
        if (value == null)
            throw new IllegalArgumentException(name + " not found");
        return value;
    }

    private LibraryCategory category(Long id) {
        return categories.findById(id).filter(x -> x.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Category not found"));
    }

    private LibraryAuthor author(Long id) {
        return authors.findById(id).filter(x -> x.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Author not found"));
    }

    private LibraryPublisher publisher(Long id) {
        return publishers.findById(id).filter(x -> x.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Publisher not found"));
    }

    private LibraryBook book(Long id) {
        return books.findLockedByIdAndOrganizationId(id, orgId()).orElseThrow(() -> new IllegalArgumentException("Book not found"));
    }

    private LibraryLoan loan(Long id) {
        return loans.findByIdAndOrganizationId(id, orgId()).orElseThrow(() -> new IllegalArgumentException("Loan not found"));
    }

    private CategoryResponse cat(LibraryCategory x) {
        return new CategoryResponse(x.getId(), x.getName(), x.getCode(), x.getDescription());
    }

    private PersonResponse person(LibraryAuthor x) {
        return new PersonResponse(x.getId(), x.getName(), x.getEmail(), x.getPhone(), x.getBiography());
    }

    private PersonResponse person(LibraryPublisher x) {
        return new PersonResponse(x.getId(), x.getName(), x.getEmail(), x.getPhone(), x.getAddress());
    }

    private BookResponse dto(LibraryBook x) {
        return new BookResponse(x.getId(), x.getTitle(), x.getIsbn(), x.getAccessionNumber(), x.getCategory() == null ? null : x.getCategory().getId(), x.getCategory() == null ? null : x.getCategory().getName(), x.getAuthor() == null ? null : x.getAuthor().getId(), x.getAuthor() == null ? null : x.getAuthor().getName(), x.getPublisher() == null ? null : x.getPublisher().getId(), x.getPublisher() == null ? null : x.getPublisher().getName(), x.getEdition(), x.getPublicationYear(), x.getShelfLocation(), x.getTotalCopies(), x.getAvailableCopies(), x.getPrice(), x.getDescription());
    }

    private LoanResponse dto(LibraryLoan x) {
        return new LoanResponse(x.getId(), x.getBook().getId(), x.getBook().getTitle(), x.getMemberType().name(), x.getMemberId(), x.getMemberName(), x.getIssueDate(), x.getDueDate(), x.getReturnDate(), x.getStatus().name());
    }

    private ReservationResponse dto(LibraryReservation x) {
        return new ReservationResponse(x.getId(), x.getBook().getId(), x.getBook().getTitle(), x.getMemberType().name(), x.getMemberId(), x.getMemberName(), x.getReservedOn(), x.getExpiresOn(), x.getStatus().name());
    }

    private FineResponse dto(LibraryFine x) {
        return new FineResponse(x.getId(), x.getLoan().getId(), x.getMemberName(), x.getLoan().getBook().getTitle(), x.getDaysOverdue(), x.getFineAmount(), x.getPaidAmount(), x.getFineAmount().subtract(x.getPaidAmount()), x.getStatus().name());
    }

    public List<CategoryResponse> categories() {
        return categories.findAllByOrganizationIdOrderByNameAsc(orgId()).stream().map(this::cat).toList();
    }

    public CategoryResponse saveCategory(CategoryRequest r) {
        LibraryCategory x = new LibraryCategory();
        x.setOrganization(org());
        x.setName(r.name().trim());
        x.setCode(r.code().trim().toUpperCase(Locale.ROOT));
        x.setDescription(r.description());
        return cat(categories.save(x));
    }

    public CategoryResponse updateCategory(Long id, CategoryRequest r) {
        LibraryCategory x = categories.findById(id).filter(a -> a.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Category not found"));
        x.setName(r.name().trim());
        x.setCode(r.code().trim().toUpperCase(Locale.ROOT));
        x.setDescription(r.description());
        return cat(x);
    }

    public void deleteCategory(Long id) {
        LibraryCategory x = category(id);
        if (books.findAllByOrganizationIdOrderByTitleAsc(orgId()).stream().anyMatch(b -> b.getCategory() != null && b.getCategory().getId().equals(id)))
            throw new IllegalStateException("Category is assigned to books");
        categories.delete(x);
    }

    public List<PersonResponse> authors() {
        return authors.findAllByOrganizationIdOrderByNameAsc(orgId()).stream().map(this::person).toList();
    }

    public PersonResponse saveAuthor(PersonRequest r) {
        LibraryAuthor x = new LibraryAuthor();
        x.setOrganization(org());
        x.setName(r.name().trim());
        x.setEmail(r.email());
        x.setPhone(r.phone());
        x.setBiography(r.address());
        return person(authors.save(x));
    }

    public PersonResponse updateAuthor(Long id, PersonRequest r) {
        LibraryAuthor x = author(id);
        x.setName(r.name().trim());
        x.setEmail(r.email());
        x.setPhone(r.phone());
        x.setBiography(r.address());
        return person(x);
    }

    public void deleteAuthor(Long id) {
        LibraryAuthor x = author(id);
        if (books.findAllByOrganizationIdOrderByTitleAsc(orgId()).stream().anyMatch(b -> b.getAuthor() != null && b.getAuthor().getId().equals(id)))
            throw new IllegalStateException("Author is assigned to books");
        authors.delete(x);
    }

    public List<PersonResponse> publishers() {
        return publishers.findAllByOrganizationIdOrderByNameAsc(orgId()).stream().map(this::person).toList();
    }

    public PersonResponse savePublisher(PersonRequest r) {
        LibraryPublisher x = new LibraryPublisher();
        x.setOrganization(org());
        x.setName(r.name().trim());
        x.setEmail(r.email());
        x.setPhone(r.phone());
        x.setAddress(r.address());
        return person(publishers.save(x));
    }

    public PersonResponse updatePublisher(Long id, PersonRequest r) {
        LibraryPublisher x = publisher(id);
        x.setName(r.name().trim());
        x.setEmail(r.email());
        x.setPhone(r.phone());
        x.setAddress(r.address());
        return person(x);
    }

    public void deletePublisher(Long id) {
        LibraryPublisher x = publisher(id);
        if (books.findAllByOrganizationIdOrderByTitleAsc(orgId()).stream().anyMatch(b -> b.getPublisher() != null && b.getPublisher().getId().equals(id)))
            throw new IllegalStateException("Publisher is assigned to books");
        publishers.delete(x);
    }

    public List<BookResponse> books(String q) {
        return books.findAllByOrganizationIdOrderByTitleAsc(orgId()).stream().filter(b -> !StringUtils.hasText(q) || b.getTitle().toLowerCase().contains(q.toLowerCase()) || (b.getIsbn() != null && b.getIsbn().contains(q)) || (b.getAccessionNumber() != null && b.getAccessionNumber().toLowerCase().contains(q.toLowerCase()))).map(this::dto).toList();
    }

    /**
     * Applies book details while keeping available copies consistent with
     * the number of currently issued loans.
     * <p>
     * Recalculating from active loans also repairs records whose
     * availableCopies value was previously saved incorrectly.
     */
    private void fill(LibraryBook book, BookRequest request) {
        int newTotalCopies = request.totalCopies();

        long issuedCopies = 0;
        if (book.getId() != null) {
            issuedCopies = loans.findAllByOrganizationIdOrderByIssueDateDesc(orgId()).stream().filter(loan -> loan.getBook().getId().equals(book.getId())).filter(loan -> loan.getStatus() == LibraryLoan.LoanStatus.ISSUED).count();
        }

        if (newTotalCopies < issuedCopies) {
            throw new IllegalArgumentException("Total copies cannot be less than copies currently issued (" + issuedCopies + ")");
        }

        book.setTitle(request.title().trim());
        book.setIsbn(request.isbn() == null || request.isbn().isBlank() ? null : request.isbn().trim());
        book.setAccessionNumber(request.accessionNumber().trim());
        book.setCategory(request.categoryId() == null ? null : category(request.categoryId()));
        book.setAuthor(request.authorId() == null ? null : author(request.authorId()));
        book.setPublisher(request.publisherId() == null ? null : publisher(request.publisherId()));
        book.setEdition(request.edition());
        book.setPublicationYear(request.publicationYear());
        book.setShelfLocation(request.shelfLocation());

        book.setTotalCopies(newTotalCopies);
        book.setAvailableCopies(newTotalCopies - Math.toIntExact(issuedCopies));

        book.setPrice(request.price());
        book.setDescription(request.description());
    }

    public BookResponse saveBook(BookRequest r) {
        LibraryBook x = new LibraryBook();
        x.setOrganization(org());
        x.setTotalCopies(0);
        x.setAvailableCopies(0);
        fill(x, r);
        return dto(books.save(x));
    }

    public BookResponse updateBook(Long id, BookRequest r) {
        LibraryBook x = book(id);
        fill(x, r);
        return dto(x);
    }

    public void deleteBook(Long id) {
        LibraryBook x = book(id);
        if (x.getAvailableCopies() != x.getTotalCopies())
            throw new IllegalStateException("Cannot delete a book while copies are issued");
        books.delete(x);
    }

    public List<LoanResponse> loans(String status) {
        return loans.findAllByOrganizationIdOrderByIssueDateDesc(orgId()).stream().filter(l -> !StringUtils.hasText(status) || l.getStatus().name().equalsIgnoreCase(status)).map(this::dto).toList();
    }

    public LoanResponse issue(IssueRequest r) {
        LibraryBook b = book(r.bookId());
        LibraryLoan.MemberType memberType = LibraryLoan.MemberType.valueOf(r.memberType().toUpperCase(Locale.ROOT));
        if (memberType == LibraryLoan.MemberType.STUDENT) {
            students.findByIdAndActiveTrue(r.memberId()).filter(st -> st.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Student not found in this organization"));
        } else {
            employees.findByIdAndOrganization_Id(r.memberId(), orgId()).orElseThrow(() -> new IllegalArgumentException("Staff member not found in this organization"));
        }
        long activeLoans = loans.findAllByOrganizationIdOrderByIssueDateDesc(orgId()).stream().filter(l -> l.getStatus() == LibraryLoan.LoanStatus.ISSUED && l.getMemberType() == memberType && l.getMemberId().equals(r.memberId())).count();
        if (activeLoans >= 3)
            throw new IllegalStateException("Member has reached the maximum of 3 active loans");
        if (b.getAvailableCopies() < 1)
            throw new IllegalStateException("No available copy. Place a reservation instead.");
        if (r.dueDate().isBefore(r.issueDate()))
            throw new IllegalArgumentException("Due date cannot be before issue date");
        LibraryLoan x = new LibraryLoan();
        x.setOrganization(org());
        x.setBook(b);
        x.setMemberId(r.memberId());
        x.setMemberName(r.memberName().trim());
        x.setMemberType(memberType);
        x.setIssueDate(r.issueDate());
        x.setDueDate(r.dueDate());
        x.setStatus(LibraryLoan.LoanStatus.ISSUED);
        b.setAvailableCopies(b.getAvailableCopies() - 1);
        return dto(loans.save(x));
    }

    public LoanResponse returnBook(ReturnRequest r) {
        LibraryLoan x = loan(r.loanId());
        if (x.getStatus() != LibraryLoan.LoanStatus.ISSUED)
            throw new IllegalStateException("This loan is already returned or closed");
        LocalDate returned = r.returnDate() == null ? LocalDate.now() : r.returnDate();
        if (returned.isBefore(x.getIssueDate()))
            throw new IllegalArgumentException("Return date cannot be before issue date");
        x.setReturnDate(returned);
        x.setStatus(LibraryLoan.LoanStatus.RETURNED);
        x.getBook().setAvailableCopies(Math.min(x.getBook().getTotalCopies(), x.getBook().getAvailableCopies() + 1));
        long days = Math.max(0, ChronoUnit.DAYS.between(x.getDueDate(), returned));
        if (days > 0) {
            LibraryFine f = new LibraryFine();
            f.setOrganization(org());
            f.setLoan(x);
            f.setMemberName(x.getMemberName());
            f.setDaysOverdue((int) days);
            f.setFineAmount(BigDecimal.valueOf(days).multiply(BigDecimal.valueOf(5)));
            f.setPaidAmount(BigDecimal.ZERO);
            f.setStatus(LibraryFine.FineStatus.UNPAID);
            fines.save(f);
        }
        return dto(x);
    }

    public List<ReservationResponse> reservations() {
        return reservations.findAllByOrganizationIdOrderByReservedOnDesc(orgId()).stream().map(this::dto).toList();
    }

    public ReservationResponse reserve(ReservationRequest r) {
        LibraryBook b = book(r.bookId());
        LibraryLoan.MemberType memberType = LibraryLoan.MemberType.valueOf(r.memberType().toUpperCase(Locale.ROOT));
        if (memberType == LibraryLoan.MemberType.STUDENT)
            students.findByIdAndActiveTrue(r.memberId()).filter(st -> st.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Student not found in this organization"));
        else
            employees.findByIdAndOrganization_Id(r.memberId(), orgId()).orElseThrow(() -> new IllegalArgumentException("Staff member not found in this organization"));
        LibraryReservation x = new LibraryReservation();
        x.setOrganization(org());
        x.setBook(b);
        x.setMemberId(r.memberId());
        x.setMemberName(r.memberName().trim());
        x.setMemberType(memberType);
        x.setReservedOn(LocalDate.now());
        x.setExpiresOn(r.expiresOn());
        x.setStatus(LibraryReservation.ReservationStatus.WAITING);
        if (b.getAvailableCopies() > 0) {
            x.setStatus(LibraryReservation.ReservationStatus.READY);
        }
        return dto(reservations.save(x));
    }

    public void cancelReservation(Long id) {
        LibraryReservation x = reservations.findById(id).filter(a -> a.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Reservation not found"));
        if (x.getStatus() == LibraryReservation.ReservationStatus.FULFILLED)
            throw new IllegalStateException("Fulfilled reservation cannot be cancelled");
        x.setStatus(LibraryReservation.ReservationStatus.CANCELLED);
    }

    public List<FineResponse> fines(String status) {
        return fines.findAllByOrganizationIdOrderByCreatedAtDesc(orgId()).stream().filter(f -> !StringUtils.hasText(status) || f.getStatus().name().equalsIgnoreCase(status)).map(this::dto).toList();
    }

    public FineResponse payFine(Long id, BigDecimal amount) {
        LibraryFine f = fines.findById(id).filter(x -> x.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Fine not found"));
        if (f.getStatus() == LibraryFine.FineStatus.WAIVED)
            throw new IllegalStateException("Waived fine cannot be paid");
        BigDecimal balance = f.getFineAmount().subtract(f.getPaidAmount());
        if (amount.compareTo(balance) > 0)
            throw new IllegalArgumentException("Payment exceeds fine balance");
        f.setPaidAmount(f.getPaidAmount().add(amount));
        f.setStatus(f.getPaidAmount().compareTo(f.getFineAmount()) >= 0 ? LibraryFine.FineStatus.PAID : LibraryFine.FineStatus.PARTIALLY_PAID);
        return dto(f);
    }

    public FineResponse waiveFine(Long id) {
        LibraryFine f = fines.findById(id).filter(x -> x.getOrganization().getId().equals(orgId())).orElseThrow(() -> new IllegalArgumentException("Fine not found"));
        f.setStatus(LibraryFine.FineStatus.WAIVED);
        return dto(f);
    }

    public ReportResponse report(LocalDate from, LocalDate to) {
        List<LibraryBook> all = books.findAllByOrganizationIdOrderByTitleAsc(orgId());
        List<LibraryLoan> ls = loans.findAllByOrganizationIdOrderByIssueDateDesc(orgId());
        List<LibraryReservation> rs = reservations.findAllByOrganizationIdOrderByReservedOnDesc(orgId());
        List<LibraryFine> fs = fines.findAllByOrganizationIdOrderByCreatedAtDesc(orgId());
        long total = all.stream().mapToLong(LibraryBook::getTotalCopies).sum(), avail = all.stream().mapToLong(LibraryBook::getAvailableCopies).sum();
        long issued = ls.stream().filter(l -> l.getStatus() == LibraryLoan.LoanStatus.ISSUED).count();
        long overdue = ls.stream().filter(l -> l.getStatus() == LibraryLoan.LoanStatus.ISSUED && l.getDueDate().isBefore(LocalDate.now())).count();
        BigDecimal outstanding = fs.stream().filter(f -> f.getStatus() == LibraryFine.FineStatus.UNPAID || f.getStatus() == LibraryFine.FineStatus.PARTIALLY_PAID).map(f -> f.getFineAmount().subtract(f.getPaidAmount())).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new ReportResponse(all.size(), total, avail, issued, overdue, rs.stream().filter(r -> r.getStatus() == LibraryReservation.ReservationStatus.WAITING || r.getStatus() == LibraryReservation.ReservationStatus.READY).count(), fs.stream().filter(f -> f.getStatus() == LibraryFine.FineStatus.UNPAID || f.getStatus() == LibraryFine.FineStatus.PARTIALLY_PAID).count(), outstanding);
    }
}
