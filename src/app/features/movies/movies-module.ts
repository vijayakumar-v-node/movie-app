import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MovieList } from './movie-list/movie-list.component';
import { MovieForm } from './movie-form/movie-form.component';
import { MovieDetail } from './movie-detail/movie-detail.component';
import { ReactiveFormsModule } from '@angular/forms';
import { Dashboard } from '../dashboard/dashboard/dashboard.component';
import { MoviesRoutingModule } from './movies-routing.module';
import { SharedModule } from '../../shared/shared-module';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@NgModule({
  declarations: [MovieList, MovieForm, MovieDetail, Dashboard],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MoviesRoutingModule,
    SharedModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ]
})
export class MoviesModule {}
