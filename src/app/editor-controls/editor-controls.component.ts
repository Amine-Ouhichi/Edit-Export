import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-editor-controls',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './editor-controls.component.html',
  styleUrls: ['./editor-controls.component.scss']
})
export class EditorControlsComponent {
  @Input() isPlaying: boolean = false;
  @Output() add = new EventEmitter<'video' | 'audio' | 'image' | 'text'>();
  @Output() playPause = new EventEmitter<void>();
  @Output() export = new EventEmitter<void>();
}