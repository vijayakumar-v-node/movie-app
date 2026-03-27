import { Component, Input } from '@angular/core';
import { Movie } from '../../../core/services/movie.service';

@Component({
  selector: 'app-movie-card',
  standalone: false,
  templateUrl: './movie-card.html',
  styleUrls: ['./movie-card.scss']
})
export class MovieCard {
  @Input() movie?: Movie;
}
