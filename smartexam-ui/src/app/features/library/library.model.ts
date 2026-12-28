export type LibrarySection = 'books'|'categories'|'authors'|'publishers'|'issue'|'return'|'reservations'|'fines'|'reports';
export interface LibraryCategory { id:number; name:string; code:string; description?:string; }
export interface LibraryPerson { id:number; name:string; email?:string; phone?:string; address?:string; }
export interface LibraryBook { id:number; title:string; isbn?:string; accessionNumber:string; categoryId?:number; categoryName?:string; authorId?:number; authorName?:string; publisherId?:number; publisherName?:string; edition?:string; publicationYear?:number; shelfLocation?:string; totalCopies:number; availableCopies:number; price?:number; description?:string; }
export interface LibraryLoan { id:number; bookId:number; bookTitle:string; memberType:string; memberId:number; memberName:string; issueDate:string; dueDate:string; returnDate?:string; status:string; }
export interface LibraryReservation { id:number; bookId:number; bookTitle:string; memberType:string; memberId:number; memberName:string; reservedOn:string; expiresOn?:string; status:string; }
export interface LibraryFine { id:number; loanId:number; memberName:string; bookTitle:string; daysOverdue:number; fineAmount:number; paidAmount:number; balance:number; status:string; }
export interface LibraryReport { totalBooks:number; totalCopies:number; availableCopies:number; issuedBooks:number; overdueBooks:number; activeReservations:number; unpaidFines:number; outstandingFineAmount:number; }
