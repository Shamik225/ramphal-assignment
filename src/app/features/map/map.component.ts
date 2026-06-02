import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ElementRef, ViewChild, Input, OnChanges, SimpleChanges
} from '@angular/core';
import * as L from 'leaflet';
import 'leaflet.markercluster';
import { Flight } from '../../core/models/flight.model';
import { FlightService } from '../../core/services/flight.service';
import { Subscription } from 'rxjs';

// Fix default marker icons for Webpack
const iconDefault = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34]
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.scss']
})
export class MapComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef;
  @Input() flights: Flight[] = [];
  @Input() selectedFlight: Flight | null = null;

  private map!: L.Map;
  private markerCluster!: L.MarkerClusterGroup;
  private markersMap = new Map<string, L.Marker>();
  private routeLayer: L.LayerGroup = L.layerGroup();
  private airportLayer: L.LayerGroup = L.layerGroup();
  private sub!: Subscription;

  constructor(private flightService: FlightService) {}

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.initMap();
    this.addAirportLayer();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) return;
    if (changes['flights']) {
      this.renderMarkers();
    }
    if (changes['selectedFlight']) {
      this.handleFlightSelection();
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    this.map?.remove();
  }

  private initMap(): void {
    this.map = L.map(this.mapContainer.nativeElement, {
      center: [20, 0],
      zoom: 3,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 18
    }).addTo(this.map);

    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.control.attribution({ position: 'bottomleft', prefix: '' })
      .addAttribution('© CartoDB').addTo(this.map);

    this.markerCluster = (L as any).markerClusterGroup({
      maxClusterRadius: 50,
      iconCreateFunction: (cluster: any) => {
        return L.divIcon({
          html: `<div class="cluster-icon">${cluster.getChildCount()}</div>`,
          className: '', iconSize: [36, 36]
        });
      }
    });
    this.map.addLayer(this.markerCluster);
    this.routeLayer.addTo(this.map);
    this.airportLayer.addTo(this.map);

    if (this.flights?.length) this.renderMarkers();
  }

  private getPlaneIcon(flight: Flight): L.DivIcon {
    const statusColor: Record<string, string> = {
      active: '#22c55e', delayed: '#f59e0b',
      arrived: '#3b82f6', scheduled: '#8b5cf6', cancelled: '#ef4444'
    };
    const color = statusColor[flight.status] || '#fff';
    const rotation = flight.heading || 0;
    return L.divIcon({
      className: '',
      html: `<div class="plane-marker" style="transform: rotate(${rotation}deg); color: ${color};">✈</div>`,
      iconSize: [24, 24], iconAnchor: [12, 12]
    });
  }

  private renderMarkers(): void {
    this.markerCluster.clearLayers();
    this.markersMap.clear();

    this.flights.forEach(flight => {
      const marker = L.marker([flight.currentLat, flight.currentLng], {
        icon: this.getPlaneIcon(flight)
      });

      marker.bindPopup(`
        <div class="flight-popup">
          <div class="fp-number">${flight.flightNumber}</div>
          <div class="fp-route">${flight.origin.code} → ${flight.destination.code}</div>
          <div class="fp-status fp-status--${flight.status}">${flight.status.toUpperCase()}</div>
        </div>
      `, { className: 'flight-popup-wrapper', closeButton: false });

      marker.on('click', () => {
        this.flightService.selectFlight(flight);
      });

      marker.on('mouseover', () => marker.openPopup());
      marker.on('mouseout', () => marker.closePopup());

      this.markersMap.set(flight.id, marker);
      this.markerCluster.addLayer(marker);
    });
  }

  private handleFlightSelection(): void {
    this.routeLayer.clearLayers();

    if (!this.selectedFlight) return;

    const flight = this.selectedFlight;

    // Draw route
    const origin: L.LatLngExpression = [flight.origin.lat, flight.origin.lng];
    const dest: L.LatLngExpression = [flight.destination.lat, flight.destination.lng];
    const current: L.LatLngExpression = [flight.currentLat, flight.currentLng];

    // Great circle approximation — straight line for mock
    L.polyline([origin, dest], {
      color: 'rgba(59, 130, 246, 0.25)',
      weight: 1.5,
      dashArray: '6,8'
    }).addTo(this.routeLayer);

    // Completed segment
    L.polyline([origin, current], {
      color: '#3b82f6',
      weight: 2.5
    }).addTo(this.routeLayer);

    // Origin marker
    L.circleMarker(origin, {
      radius: 7, color: '#3b82f6', fillColor: '#1e3a8a', fillOpacity: 1, weight: 2
    }).bindTooltip(flight.origin.code, { permanent: true, direction: 'top', className: 'airport-label' })
      .addTo(this.routeLayer);

    // Destination marker
    L.circleMarker(dest, {
      radius: 7, color: '#8b5cf6', fillColor: '#2e1065', fillOpacity: 1, weight: 2
    }).bindTooltip(flight.destination.code, { permanent: true, direction: 'top', className: 'airport-label' })
      .addTo(this.routeLayer);

    // Pan to current position
    this.map.flyTo(current, 5, { duration: 1.2 });
  }

  private addAirportLayer(): void {
    // Major airports as subtle background markers
    const airports = [
      { code: 'LHR', lat: 51.4775, lng: -0.4614 }, { code: 'JFK', lat: 40.6413, lng: -73.7781 },
      { code: 'DXB', lat: 25.2532, lng: 55.3657 }, { code: 'SIN', lat: 1.3644, lng: 103.9915 },
      { code: 'NRT', lat: 35.772, lng: 140.3929 }, { code: 'DEL', lat: 28.5665, lng: 77.1031 },
    ];
    airports.forEach(a => {
      L.circleMarker([a.lat, a.lng], {
        radius: 4, color: 'rgba(148,163,184,0.5)', fillColor: 'rgba(148,163,184,0.3)',
        fillOpacity: 1, weight: 1
      }).bindTooltip(a.code, { direction: 'top', className: 'airport-label' })
        .addTo(this.airportLayer);
    });
  }

  setTheme(dark: boolean): void {
    const url = dark
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
        : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
    L.tileLayer(url, { maxZoom: 18 }).addTo(this.map);
    }
}