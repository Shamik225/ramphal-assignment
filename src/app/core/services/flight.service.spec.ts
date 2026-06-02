/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { FlightService } from './flight.service';

describe('FlightService', () => {
  let service: FlightService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [FlightService]
    });
    service = TestBed.inject(FlightService);
    http = TestBed.inject(HttpTestingController);
  });

  it('should load flights', () => {
    const mockFlights = { flights: [{ id: 'f1', flightNumber: 'AI302', status: 'active' }] };
    http.expectOne('/assets/data/flights.json').flush(mockFlights);
    service.flights$.subscribe(f => expect(f.length).toBe(1));
  });

  it('should filter by status', () => {
    service.updateFilter({ status: 'active' });
    service.filter$.subscribe(f => expect(f.status).toBe('active'));
  });

  afterEach(() => http.verify());
});