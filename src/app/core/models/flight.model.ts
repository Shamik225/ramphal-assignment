export type FlightStatus = 'active' | 'delayed' | 'arrived' | 'scheduled' | 'cancelled';

export interface Airport {
  code: string;
  name: string;
  city: string;
  lat: number;
  lng: number;
}

export interface Flight {
  id: string;
  flightNumber: string;
  callsign: string;
  aircraftType: string;
  origin: Airport;
  destination: Airport;
  status: FlightStatus;
  currentLat: number;
  currentLng: number;
  altitude: number;
  speed: number;
  heading: number;
  estimatedDeparture: string;
  estimatedArrival: string;
  progress: number; // 0–100
}