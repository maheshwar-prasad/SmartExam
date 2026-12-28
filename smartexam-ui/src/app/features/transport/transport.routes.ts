import { Routes } from '@angular/router';
export const TRANSPORT_ROUTES: Routes = [
 {path:'',pathMatch:'full',redirectTo:'vehicles'},
 ...(['vehicles','drivers','routes','stops','students','fees','reports'] as const).map(section=>({
   path:section,
   loadComponent:()=>import('./transport-page.component').then(m=>m.TransportPageComponent),
   data:{section}
 }))
];
