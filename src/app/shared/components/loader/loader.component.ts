import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: false,
  templateUrl: './loader.html',
  styleUrls: ['./loader.scss']
})
export class Loader {
  @Input() label = 'Loading...';
}
