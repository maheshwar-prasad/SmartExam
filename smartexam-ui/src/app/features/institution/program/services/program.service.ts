import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import {
  Injectable,
  inject
} from '@angular/core';

import {
  Observable
} from 'rxjs';

import {
  CreateProgramRequest,
  Program,
  UpdateProgramRequest
} from '../models/program.model';

import {
  environment
} from '../../../../../environments/environment';


/**
 * Common Spring Boot pagination response.
 */
export interface PageResponse<T> {
  content: T[];

  empty: boolean;
  first: boolean;
  last: boolean;

  number: number;
  numberOfElements: number;
  size: number;

  totalElements: number;
  totalPages: number;

  pageable?: {
    offset: number;
    pageNumber: number;
    pageSize: number;
    paged?: boolean;
    unpaged?: boolean;
  };

  sort?: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
}


/**
 * Parameters used for program listing.
 */
export interface ProgramSearchParams {
  organizationId: number;

  page?: number;
  size?: number;

  sortBy?: string;
  direction?: 'asc' | 'desc';

  search?: string;
  programType?: string;
  active?: string;
}


@Injectable({
  providedIn: 'root'
})
export class ProgramService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    `${environment.apiUrl}/api/v1/programs`;


  /**
   * Get programs with pagination, sorting, search and filters.
   */
  getPrograms(
    searchParams: ProgramSearchParams
  ): Observable<PageResponse<Program>> {

    let params = new HttpParams()
      .set(
        'organizationId',
        String(searchParams.organizationId)
      )
      .set(
        'page',
        String(searchParams.page ?? 0)
      )
      .set(
        'size',
        String(searchParams.size ?? 10)
      )
      .set(
        'sortBy',
        searchParams.sortBy ?? 'name'
      )
      .set(
        'direction',
        searchParams.direction ?? 'asc'
      );


    /**
     * Search by program name/code.
     */
    if (
      searchParams.search &&
      searchParams.search.trim().length > 0
    ) {
      params = params.set(
        'search',
        searchParams.search.trim()
      );
    }


    /**
     * Filter by program type.
     *
     * Example:
     * UNDERGRADUATE
     * POSTGRADUATE
     */
    if (
      searchParams.programType &&
      searchParams.programType.trim().length > 0
    ) {
      params = params.set(
        'programType',
        searchParams.programType
      );
    }


    /**
     * Filter by active status.
     *
     * Example:
     * ACTIVE
     * INACTIVE
     */
    if (
      searchParams.active &&
      searchParams.active.trim().length > 0
    ) {
      params = params.set(
        'active',
        searchParams.active
      );
    }


    return this.http.get<PageResponse<Program>>(
      this.apiUrl,
      {
        params
      }
    );
  }


  /**
   * Get one program by ID.
   */
  getProgramById(
    id: number,
    organizationId: number
  ): Observable<Program> {

    const params = new HttpParams()
      .set(
        'organizationId',
        String(organizationId)
      );

    return this.http.get<Program>(
      `${this.apiUrl}/${id}`,
      {
        params
      }
    );
  }


  /**
   * Create a new program.
   */
  createProgram(
    request: CreateProgramRequest
  ): Observable<Program> {

    return this.http.post<Program>(
      this.apiUrl,
      request
    );
  }


  /**
   * Update an existing program.
   */
   updateProgram(
       id: number,
       request: UpdateProgramRequest
     ): Observable<Program> {

       return this.http.put<Program>(
         `${this.apiUrl}/${id}`,
         request
       );
     }
//   updateProgram(
//     id: number,
//     organizationId: number,
//     request: UpdateProgramRequest
//   ): Observable<Program> {
//
//     const params = new HttpParams()
//       .set(
//         'organizationId',
//         String(organizationId)
//       );
//
//     return this.http.put<Program>(
//       `${this.apiUrl}/${id}`,
//       request,
//       {
//         params
//       }
//     );
//   }


  /**
   * Delete a program.
   */
  deleteProgram(
    id: number,
    organizationId: number
  ): Observable<void> {

    const params = new HttpParams()
      .set(
        'organizationId',
        String(organizationId)
      );

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`,
      {
        params
      }
    );
  }

}
