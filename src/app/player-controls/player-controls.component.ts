import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-player-controls',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './player-controls.component.html',
  styleUrls: ['./player-controls.component.scss']
})
export class PlayerControlsComponent {
  @Input() isPlaying: boolean = false;
  @Input() duration: number = 0;
  @Input() currentTime: number = 0;
  @Input() isDisabled: boolean = false;

  @Output() playPause = new EventEmitter<void>();
  @Output() seek = new EventEmitter<number>();

  onSliderChange(event: Event): void {
    const newTime = parseFloat((event.target as HTMLInputElement).value);
    this.seek.emit(newTime);
  }
}