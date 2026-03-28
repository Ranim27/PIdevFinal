import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';  // 👈 important

import { AppRoutingModule } from './app-routing.module';
import { CoreModule } from './core/core.module';
import { SharedModule } from './shared/shared.module';

import { AppComponent } from './app.component';
import { LandingComponent } from './features/landing/landing.component';
import { ResourceListComponent } from './features/resource/resource-list/resource-list.component';  // 👈 ajouter
import { ResourceEditComponent } from './features/resource/resource-edit/resource-edit.component';
import { ResourceModule } from './features/resource/resource.module';

@NgModule({
  declarations: [
    AppComponent,
    LandingComponent,
    
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CommonModule,
    AppRoutingModule,
    CoreModule,
    SharedModule,
    ResourceModule,
    ReactiveFormsModule,
    HttpClientModule, 
    FormsModule  // 👈 essentiel pour HttpClient
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }