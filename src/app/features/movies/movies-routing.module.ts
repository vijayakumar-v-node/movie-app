import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Dashboard } from '../dashboard/dashboard/dashboard.component';
import { MovieForm } from './movie-form/movie-form.component';
import { MovieDetail } from './movie-detail/movie-detail.component';

const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'create', component: MovieForm, data: { mode: 'create' } },
  { path: ':id', component: MovieDetail },
  { path: ':id/edit', component: MovieForm, data: { mode: 'edit' } },
  { path: ':id/view', component: MovieForm, data: { mode: 'view' } }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MoviesRoutingModule {}
