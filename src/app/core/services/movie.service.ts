import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, map } from 'rxjs';
import { environment } from '../../../environments/environments';

export interface Movie {
  _id: string;
  title: string;
  description: string;
  cast: Array<{ name: string; role: string }>;
  crew: Array<{ name: string; role: string }>;
  releaseDate: string;
  rating: number;
  genre: string;
  state?: string;
  thumbnailUrl?: string;
  thumbnail?: string;
  videoUrl?: string;
  createdAt?: string;
}

export interface MovieListResponse {
  data: Movie[];
  total: number;
  page?: number;
  limit?: number;
}

@Injectable({ providedIn: 'root' })
export class MovieService {
  private readonly baseUrl = `${environment.apiUrl}movies`;
  private readonly moviesChangedSubject = new Subject<void>();
  readonly moviesChanged$ = this.moviesChangedSubject.asObservable();

  constructor(private http: HttpClient) {}

  getMovies(params?: Record<string, string | number>): Observable<MovieListResponse> {
    const queryParams: Record<string, string | number> = {
      ...(params ?? {}),
      _ts: Date.now()
    };
    return this.http
      .get<unknown>(this.baseUrl, { params: queryParams })
      .pipe(map((res) => this.normalizeMovieListResponse(res)));
  }

  getMovieList(params?: Record<string, string | number>): Observable<MovieListResponse> {
    return this.getMovies(params);
  }

  getMovieById(id: string): Observable<Movie> {
    return this.http
      .get<unknown>(`${this.baseUrl}/${id}`, {
        params: { _ts: Date.now() }
      })
      .pipe(map((res) => this.normalizeMovieResponse(res)));
  }

  createMovie(data: FormData): Observable<unknown> {
    return this.http
      .post(this.baseUrl, data, { observe: 'response', responseType: 'text' })
      .pipe(map((res) => this.parseResponseBody(res.body)));
  }

  updateMovie(id: string, data: FormData): Observable<unknown> {
    return this.http
      .put(`${this.baseUrl}/${id}`, data, { observe: 'response', responseType: 'text' })
      .pipe(map((res) => this.parseResponseBody(res.body)));
  }

  deleteMovie(id: string) {
    return this.http.delete(`${this.baseUrl}/${id}`);
  }

  notifyMoviesChanged(): void {
    this.moviesChangedSubject.next();
  }

  private parseResponseBody(body: string | null): unknown {
    if (!body) return {};
    try {
      return JSON.parse(body);
    } catch {
      return { message: body };
    }
  }

  private normalizeMovieListResponse(response: unknown): MovieListResponse {
    const parsed =
      typeof response === 'string' ? this.parseResponseBody(response) : response;
    const data = Array.isArray((parsed as MovieListResponse)?.data)
      ? (parsed as MovieListResponse).data
      : [];
    const total = Number((parsed as MovieListResponse)?.total) || data.length;
    const page = Number((parsed as MovieListResponse)?.page) || 1;
    const limit = Number((parsed as MovieListResponse)?.limit) || data.length || 10;
    return { data, total, page, limit };
  }

  private normalizeMovieResponse(response: unknown): Movie {
    const parsed = typeof response === 'string' ? this.parseResponseBody(response) : response;
    const maybeWrapped = (parsed as { data?: Movie })?.data;
    return (maybeWrapped ?? parsed) as Movie;
  }
}
