import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Loader } from './components/loader/loader.component';
import { Navbar } from './components/navbar/navbar.component';
import { MovieCard } from './components/movie-card/movie-card.component';
import { RouterModule } from '@angular/router';

@NgModule({
  declarations: [Loader, Navbar, MovieCard],
  imports: [CommonModule, RouterModule],
  exports: [Loader, Navbar, MovieCard]
})
export class SharedModule {}
