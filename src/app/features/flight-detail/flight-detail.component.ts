import { Component, Input } from '@angular/core';
import { Flight } from '../../core/models/flight.model';
import { FlightService } from '../../core/services/flight.service';

@Component({
  selector: 'app-flight-detail',
  templateUrl: './flight-detail.component.html',
  styleUrls: ['./flight-detail.component.scss']
})
export class FlightDetailComponent {
  @Input() flight: Flight | null = null;

  constructor(private flightService: FlightService) {}

  close(): void {
    this.flightService.selectFlight(null);
  }
}