# Fee Structure Angular Frontend

Standalone Angular feature for the MEDHA School ERP Fee Structure screen.

## Included
- Fee Structure list with paging, search and status filtering
- Create/Edit form
- Academic session, fee category and classroom lookup dropdowns
- Amount, frequency, due day, late fee, grace days and effective dates
- Activate/Deactivate actions
- Organization ID is intentionally not sent; backend derives it from the authenticated user

## Add to app.routes.ts

Import:

```ts
import { FeeStructureListComponent } from './features/fees/fee-structure/components/fee-structure-list';
```

Add a route under your authenticated application routes:

```ts
{
  path: 'fees/structures',
  component: FeeStructureListComponent
}
```

Adjust the import path to match your actual route file location and existing route nesting.

## Dependencies
The project should already have:
- `@angular/common`
- `@angular/forms`
- `@angular/common/http`
- `@angular/material/icon`
- RxJS
- an `environment.apiUrl` value

Ensure `provideHttpClient()` (or your existing HttpClientModule setup) is configured.

## API assumptions
- `GET /api/v1/fees/structures?page=0&size=20&sortBy=name&direction=asc`
- `POST /api/v1/fees/structures`
- `GET /api/v1/fees/structures/{id}`
- `PUT /api/v1/fees/structures/{id}`
- `PATCH /api/v1/fees/structures/{id}/activate`
- `PATCH /api/v1/fees/structures/{id}/deactivate`
- `GET /api/v1/academic-sessions`
- `GET /api/v1/classrooms`
- `GET /api/v1/fees/categories?page=0&size=100`

The academic session and classroom lookup URLs match the uploaded existing Angular services. The category URL matches the existing Fee Category service.

## Section
The supplied backend accepts an optional `sectionId`. This package exposes an optional numeric Section ID field because a Section service/model was not included with the supplied files. It can be replaced with a section dropdown once the existing Section API/service is provided.

## Request payload
The component sends these fields:
`academicSessionId`, `feeCategoryId`, `classRoomId`, `sectionId`, `name`, `frequency`, `amount`, `dueDay`, `lateFeeType`, `lateFeeValue`, `graceDays`, `effectiveFrom`, `effectiveTo`, `description`.

It does not send `organizationId`.
