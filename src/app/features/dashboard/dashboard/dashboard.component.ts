import { ChangeDetectorRef, Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Movie, MovieService } from '../../../core/services/movie.service';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: false,
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard implements OnInit, OnDestroy {
  movies: Movie[] = [];
  carouselIndex = 0;
  loading = false;
  errorMessage = '';
  private autoSlideSubscription?: Subscription;
  private moviesChangedSubscription?: Subscription;

  constructor(
    private movieService: MovieService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.loadCarouselMovies();
    this.moviesChangedSubscription = this.movieService.moviesChanged$.subscribe(() => {
      this.loadCarouselMovies();
    });
  }

  ngOnDestroy(): void {
    this.stopAutoSlide();
    this.moviesChangedSubscription?.unsubscribe();
  }

  get currentMovie(): Movie | undefined {
    return this.movies[this.carouselIndex];
  }

  get hasNoCarouselData(): boolean {
    return !this.loading && !this.errorMessage && !this.movies.length;
  }

  nextSlide(): void {
    if (!this.movies.length) {
      return;
    }
    this.carouselIndex = (this.carouselIndex + 1) % this.movies.length;
  }

  prevSlide(): void {
    if (!this.movies.length) {
      return;
    }
    this.carouselIndex = (this.carouselIndex - 1 + this.movies.length) % this.movies.length;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  goToMovieDetails(id: string): void {
    this.router.navigate(['/movies', id, 'view']);
  }

  selectSlide(index: number): void {
    this.carouselIndex = index;
  }

  private loadCarouselMovies(): void {
    this.loading = true;
    this.errorMessage = '';
    this.movieService
      .getMovies({ page: 1, limit: 10, sortBy: 'releaseDate', order: 'desc' })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.movies = Array.isArray(res?.data) ? res.data : [];
          this.carouselIndex = 0;
          this.startAutoSlide();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.movies = [];
          this.loading = false;
          this.stopAutoSlide();
          this.errorMessage = this.getApiErrorMessage(err, 'Unable to load carousel movies right now.');
          this.cdr.detectChanges();
        }
      });
  }

  private startAutoSlide(): void {
    this.stopAutoSlide();
    if (this.movies.length <= 1) {
      return;
    }
    this.autoSlideSubscription = interval(4000).subscribe(() => {
      // Ensure UI updates even if interval fires outside Angular zone.
      this.ngZone.run(() => {
        this.nextSlide();
        this.cdr.detectChanges();
      });
    });
  }

  private stopAutoSlide(): void {
    this.autoSlideSubscription?.unsubscribe();
    this.autoSlideSubscription = undefined;
  }

  private getApiErrorMessage(err: any, fallback: string): string {
    if (typeof err?.error === 'string' && err.error.trim()) {
      try {
        const parsed = JSON.parse(err.error);
        return parsed?.message || parsed?.error || err.error;
      } catch {
        return err.error;
      }
    }
    return err?.error?.message || err?.error?.error || err?.message || fallback;
  }
}
