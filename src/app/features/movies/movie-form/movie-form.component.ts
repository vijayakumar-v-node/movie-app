import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { Movie, MovieService } from '../../../core/services/movie.service';

@Component({
  selector: 'app-movie-form',
  standalone: false,
  templateUrl: './movie-form.html',
  styleUrls: ['./movie-form.scss']
})
export class MovieForm implements OnInit {
  form!: FormGroup;
  isLoading = false;
  isSubmitted = false;
  errorMessage = '';
  mode: 'create' | 'edit' | 'view' = 'create';
  movieId = '';
  selectedThumbnailName = '';
  selectedVideoName = '';
  thumbnailPreviewUrl = '';
  videoPreviewUrl = '';
  private thumbnailFile: File | null = null;
  private videoFile: File | null = null;

  constructor(
    private fb: FormBuilder,
    private movieService: MovieService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.mode = (this.route.snapshot.data['mode'] ?? 'create') as 'create' | 'edit' | 'view';
    this.movieId = this.route.snapshot.paramMap.get('id') ?? '';

    if (this.mode !== 'create' && this.movieId) {
      this.fetchMovie(this.movieId);
    }

    if (this.mode === 'view') {
      this.form.disable();
    }
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  get isEditMode(): boolean {
    return this.mode === 'edit';
  }

  private initForm(): void {
    this.form = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      genre: [''],
      releaseDate: ['', Validators.required],
      rating: [null, [Validators.min(0), Validators.max(10)]],
      cast: this.fb.array([]),
      crew: this.fb.array([]),
      thumbnail: [null],
      video: [null]
    });
    this.addCast();
    this.addCrew();
  }

  get f() {
    return this.form.controls;
  }

  get cast(): FormArray {
    return this.form.get('cast') as FormArray;
  }

  get crew(): FormArray {
    return this.form.get('crew') as FormArray;
  }

  addCast(value?: { name?: string; role?: string }): void {
    this.cast.push(
      this.fb.group({
        name: [value?.name ?? '', Validators.required],
        role: [value?.role ?? '', Validators.required]
      })
    );
  }

  addCrew(value?: { name?: string; role?: string }): void {
    this.crew.push(
      this.fb.group({
        name: [value?.name ?? '', Validators.required],
        role: [value?.role ?? '', Validators.required]
      })
    );
  }

  removeCast(index: number): void {
    this.cast.removeAt(index);
  }

  removeCrew(index: number): void {
    this.crew.removeAt(index);
  }

  onFileChange(event: Event, type: 'thumbnail' | 'video'): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file) return;

    if (this.isViewMode) {
      return;
    }

    if (type === 'thumbnail' && !file.type.startsWith('image/')) {
      this.errorMessage = 'Only image files are allowed for thumbnail.';
      return;
    }

    if (type === 'video' && file.type !== 'video/mp4') {
      this.errorMessage = 'Only MP4 video files are allowed.';
      return;
    }

    this.errorMessage = '';
    this.form.patchValue({ [type]: file });
    if (type === 'thumbnail') {
      this.selectedThumbnailName = file.name;
      this.thumbnailFile = file;
      this.thumbnailPreviewUrl = URL.createObjectURL(file);
      return;
    }
    this.selectedVideoName = file.name;
    this.videoFile = file;
    this.videoPreviewUrl = URL.createObjectURL(file);
  }

  submit(): void {
    this.isSubmitted = true;

    if (this.isViewMode) {
      this.router.navigate(['/movies']);
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // if (this.mode === 'create' && !this.form.value.thumbnail) {
    //   this.errorMessage = 'Thumbnail image is required.';
    //   return;
    // }

    // if (this.mode === 'create' && !this.form.value.video) {
    //   this.errorMessage = 'MP4 video is required.';
    //   return;
    // }

    this.isLoading = true;
    this.errorMessage = '';

    const formData = this.toFormData();
    const request$ = this.isEditMode
      ? this.movieService.updateMovie(this.movieId, formData)
      : this.movieService.createMovie(formData);

    request$
      .pipe(
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: () => {
          this.router.navigate(['/movies']);
        },
        error: (err) => {
          this.errorMessage =
            err?.name === 'TimeoutError'
              ? 'Request timed out. Please try again.'
              : err?.error?.message || 'Something went wrong';
        }
      });
  }

  closeForm(): void {
    this.router.navigate(['/movies']);
  }

  private fetchMovie(id: string): void {
    this.isLoading = true;
    this.movieService.getMovieById(id).subscribe({
      next: (movie: Movie) => {
        this.form.patchValue({
          title: movie.title,
          description: movie.description,
          genre: movie.genre,
          releaseDate: movie.releaseDate?.slice(0, 10),
          rating: movie.rating
        });

        this.cast.clear();
        this.crew.clear();
        (movie.cast || []).forEach((item) => this.addCast(item));
        (movie.crew || []).forEach((item) => this.addCrew(item));

        if (!movie.cast?.length) this.addCast();
        if (!movie.crew?.length) this.addCrew();
        this.thumbnailPreviewUrl = movie.thumbnailUrl || movie.thumbnail || '';
        this.videoPreviewUrl = movie.videoUrl || '';
        this.selectedThumbnailName = this.thumbnailPreviewUrl ? 'Current thumbnail' : '';
        this.selectedVideoName = this.videoPreviewUrl ? 'Current video' : '';

        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load movie details.';
      }
    });
  }

  private toFormData(): FormData {
    const formData = new FormData();
    const value = this.form.getRawValue();
    formData.append('title', value.title);
    formData.append('description', value.description);
    formData.append('releaseDate', value.releaseDate);
    formData.append('rating', value.rating !== null ? String(value.rating) : '');
    formData.append('genre', value.genre);
    formData.append('cast', JSON.stringify(value.cast));
    formData.append('crew', JSON.stringify(value.crew));

    if (this.thumbnailFile) {
      formData.append('thumbnail', this.thumbnailFile);
    }
    if (this.videoFile) {
      formData.append('video', this.videoFile);
    }

    return formData;
  }
}