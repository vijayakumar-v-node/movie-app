import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Movie, MovieService } from '../../../core/services/movie.service';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-movie-list',
  standalone: false,
  templateUrl: './movie-list.html',
  styleUrls: ['./movie-list.scss']
})
export class MovieList implements OnInit, OnDestroy {
  dataSource = new MatTableDataSource<Movie>([]);
  displayedColumns: string[] = ['title', 'thumbnail', 'releaseDate', 'genre', 'rating', 'actions'];
  isLoading = false;
  errorMessage = '';

  page = 1;
  limit = 10;
  total = 0;
  search = '';
  ratingFilter = '';
  releaseDateFilter = '';
  sortBy = 'releaseDate';
  order = 'desc';
  readonly sortableColumns = new Set(['title', 'releaseDate', 'rating']);
  private readonly search$ = new Subject<string>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    private movieService: MovieService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.search$
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((value) => {
        this.search = value;
        this.page = 1;
        this.loadMovies();
      });
    this.loadMovies();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get hasNoData(): boolean {
    return !this.isLoading && !this.errorMessage && this.dataSource.data.length === 0;
  }

  loadMovies(): void {
    this.isLoading = true;
    this.errorMessage = '';

    const params: Record<string, string | number> = {
      page: this.page,
      limit: this.limit,
      sortBy: this.sortBy,
      order: this.order
    };
    if (this.search.trim()) {
      params['search'] = this.search?.trim() || '';
    }
    if (this.ratingFilter) {
      params['minRating'] = this.ratingFilter;
    }
    if (this.releaseDateFilter) {
      params['releaseDate'] = this.releaseDateFilter;
    }

    this.movieService
      .getMovies(params)
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          const movies = Array.isArray(res?.data) ? res.data : [];
          this.dataSource.data = movies;
          this.total = Number(res?.total) || 0;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.isLoading = false;
          this.errorMessage = err?.error?.message || 'Failed to load movies';
          this.cdr.detectChanges();
        }
      });
  }

  onSearch(value: string): void {
    this.search$.next(value.trim());
  }

  onFilterRating(value: string): void {
    if (value === '') {
      this.ratingFilter = '';
      this.page = 1;
      this.loadMovies();
      return;
    }
    const numericRating = Number(value);
    if (Number.isNaN(numericRating)) {
      return;
    }
    const safeRating = Math.min(10, Math.max(0, numericRating));
    this.ratingFilter = String(safeRating);
    this.page = 1;
    this.loadMovies();
  }

  onFilterReleaseDate(value: string): void {
    this.releaseDateFilter = value;
    this.page = 1;
    this.loadMovies();
  }

  onSort(column: string): void {
    if (!this.sortableColumns.has(column)) {
      return;
    }
    if (this.sortBy === column) {
      this.order = this.order === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.order = 'asc';
    }
    this.loadMovies();
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.limit = event.pageSize;
    this.loadMovies();
  }

  clearFilters(): void {
    this.search = '';
    this.ratingFilter = '';
    this.releaseDateFilter = '';
    this.page = 1;
    this.loadMovies();
  }

  getSortArrow(column: string): string {
    if (this.sortBy !== column) return '';
    return this.order === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }

  viewMovie(id: string): void {
    this.router.navigate(['/movies', id, 'view']);
  }

  editMovie(id: string): void {
    this.router.navigate(['/movies', id, 'edit']);
  }

  deleteMovie(id: string): void {
    if (!confirm('Are you sure you want to delete this movie?')) return;

    this.movieService.deleteMovie(id).subscribe({
      next: () => {
        this.loadMovies();
        this.movieService.notifyMoviesChanged();
      },
      error: () => {
        alert('Delete failed');
      }
    });
  }
}
