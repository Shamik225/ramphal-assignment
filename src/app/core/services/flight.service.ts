import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import { Flight, FlightStatus } from '../models/flight.model';

export interface FlightFilter {
  callsign: string;
  status: string;
  origin: string;
  destination: string;
}

@Injectable({ providedIn: 'root' })
export class FlightService {
  private flightsSubject = new BehaviorSubject<Flight[]>([]);
  private selectedFlightSubject = new BehaviorSubject<Flight | null>(null);
  private filterSubject = new BehaviorSubject<FlightFilter>({
    callsign: '', status: '', origin: '', destination: ''
  });

  flights$ = this.flightsSubject.asObservable();
  selectedFlight$ = this.selectedFlightSubject.asObservable();
  filter$ = this.filterSubject.asObservable();

  filteredFlights$: Observable<Flight[]> = combineLatest([
    this.flights$, this.filter$
  ]).pipe(
    map(([flights, filter]) => flights.filter(f => {
      const cs = f.callsign.toLowerCase().includes(filter.callsign.toLowerCase());
      const st = !filter.status || f.status === filter.status;
      const or = !filter.origin || f.origin.code === filter.origin;
      const ds = !filter.destination || f.destination.code === filter.destination;
      return cs && st && or && ds;
    }))
  );

  constructor(private http: HttpClient) {
    this.loadFlights();
  }

  private loadFlights(): void {
    this.http.get<{ flights: Flight[] }>('/assets/data/flights.json').subscribe(
      data => this.flightsSubject.next(data.flights)
    );
  }

  selectFlight(flight: Flight | null): void {
    this.selectedFlightSubject.next(flight);
  }

  updateFilter(filter: Partial<FlightFilter>): void {
    this.filterSubject.next({ ...this.filterSubject.value, ...filter });
  }

  getKPIs(): Observable<{ total: number; active: number; delayed: number; arrived: number; scheduled: number; cancelled: number }> {
    return this.flights$.pipe(
      map(flights => ({
        total: flights.length,
        active: flights.filter(f => f.status === 'active').length,
        delayed: flights.filter(f => f.status === 'delayed').length,
        arrived: flights.filter(f => f.status === 'arrived').length,
        scheduled: flights.filter(f => f.status === 'scheduled').length,
        cancelled: flights.filter(f => f.status === 'cancelled').length,
      }))
    );
  }

  getUniqueOrigins(): Observable<string[]> {
    return this.flights$.pipe(
      map(flights => [...new Set(flights.map(f => f.origin.code))].sort())
    );
  }

  getUniqueDestinations(): Observable<string[]> {
    return this.flights$.pipe(
      map(flights => [...new Set(flights.map(f => f.destination.code))].sort())
    );
  }
}