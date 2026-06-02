import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { Flight } from '../../core/models/flight.model';
import { FlightService } from '../../core/services/flight.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  filteredFlights: Flight[] = [];
  selectedFlight: Flight | null = null;
  kpis = { total: 0, active: 0, delayed: 0, arrived: 0, scheduled: 0, cancelled: 0 };
  private destroy$ = new Subject<void>();

  constructor(public flightService: FlightService) {}

  ngOnInit(): void {
    this.flightService.filteredFlights$.pipe(takeUntil(this.destroy$))
      .subscribe(f => this.filteredFlights = f);

    this.flightService.selectedFlight$.pipe(takeUntil(this.destroy$))
      .subscribe(f => this.selectedFlight = f);

    this.flightService.getKPIs().pipe(takeUntil(this.destroy$))
      .subscribe(k => this.kpis = k);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}