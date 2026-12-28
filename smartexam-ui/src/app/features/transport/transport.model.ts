export type TransportSection = 'vehicles'|'drivers'|'routes'|'stops'|'students'|'fees'|'reports';
export interface TransportRow { id:number; [key:string]:any; }
export interface TransportReport { vehicles:number; drivers:number; routes:number; stops:number; activeAssignments:number; feeDue:number; overdueFees:number; }
