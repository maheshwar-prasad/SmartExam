export type HostelSection =
  | 'hostels' | 'buildings' | 'rooms' | 'beds'
  | 'allocation' | 'attendance' | 'fees' | 'reports';

export interface HostelRow {
  id: number;
  [key: string]: any;
}

export interface HostelReport {
  hostels: number;
  buildings: number;
  rooms: number;
  beds: number;
  occupiedBeds: number;
  availableBeds: number;
  activeAllocations: number;
  outstandingFees: number;
  overdueFees: number;
}
