import { Routes } from '@angular/router';
import { LibraryPageComponent } from './library-page.component';
export const LIBRARY_ROUTES: Routes = [
 {path:'books',component:LibraryPageComponent,data:{section:'books'}},
 {path:'categories',component:LibraryPageComponent,data:{section:'categories'}},
 {path:'authors',component:LibraryPageComponent,data:{section:'authors'}},
 {path:'publishers',component:LibraryPageComponent,data:{section:'publishers'}},
 {path:'issue',component:LibraryPageComponent,data:{section:'issue'}},
 {path:'return',component:LibraryPageComponent,data:{section:'return'}},
 {path:'reservations',component:LibraryPageComponent,data:{section:'reservations'}},
 {path:'fines',component:LibraryPageComponent,data:{section:'fines'}},
 {path:'reports',component:LibraryPageComponent,data:{section:'reports'}},
 {path:'',pathMatch:'full',redirectTo:'books'}
];
