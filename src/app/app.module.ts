import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { MapComponent } from './features/map/map.component';
import { FlightListComponent } from './features/flight-list/flight-list.component';
import { FlightDetailComponent } from './features/flight-detail/flight-detail.component';
import { KpiCardComponent } from './shared/components/kpi-card/kpi-card.component';

@NgModule({
  declarations: [
    AppComponent,
    DashboardComponent,
    MapComponent,
    FlightListComponent,
    FlightDetailComponent,
    KpiCardComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    ReactiveFormsModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
