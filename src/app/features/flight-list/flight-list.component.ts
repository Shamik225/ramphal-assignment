import { Component, OnInit, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { Flight } from '../../core/models/flight.model';
import { FlightService } from '../../core/services/flight.service';

@Component({
  selector: 'app-flight-list',
  templateUrl: './flight-list.component.html',
  styleUrls: ['./flight-list.component.scss']
})
export class FlightListComponent implements OnInit, OnDestroy {
  @Input() flights: Flight[] = [];
  @Input() selectedFlight: Flight | null = null;
  @Output() flightSelected = new EventEmitter<Flight>();

  filterForm!: FormGroup;
  origins: string[] = [];
  destinations: string[] = [];
  private destroy$ = new Subject<void>();

  readonly statuses = ['active', 'delayed', 'arrived', 'scheduled', 'cancelled'];

  constructor(private fb: FormBuilder, private flightService: FlightService) {}

  ngOnInit(): void {
    this.filterForm = this.fb.group({
      callsign: [''],
      status: [''],
      origin: [''],
      destination: ['']
    });

    this.filterForm.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(val => {
      this.flightService.updateFilter(val);
    });

    this.flightService.getUniqueOrigins().pipe(takeUntil(this.destroy$))
      .subscribe(o => this.origins = o);
    this.flightService.getUniqueDestinations().pipe(takeUntil(this.destroy$))
      .subscribe(d => this.destinations = d);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onFlightClick(flight: Flight): void {
    this.flightService.selectFlight(flight);
    this.flightSelected.emit(flight);
  }

  clearFilters(): void {
    this.filterForm.reset({ callsign: '', status: '', origin: '', destination: '' });
  }

  trackByFlight(_: number, f: Flight): string { return f.id; }
}