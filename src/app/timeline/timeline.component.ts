import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineRow } from '../editor.service'; // Importer les types du service

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './timeline.component.html',
  styleUrls: ['./timeline.component.scss']
})
export class TimelineComponent {
  @Input() timelineData: TimelineRow[] = [];
  @Input() currentTime: number = 0;
  @Output() seek = new EventEmitter<number>();
  
  // Pixels par seconde. Augmenter cette valeur "zoome" dans la timeline.
  scale = 50;

  onTimelineClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    // On cherche l'élément parent qui représente toute la zone cliquable
    const area = target.closest('.timeline-area');
    if (!area) return;
    const rect = area.getBoundingClientRect();
    
    // Calculer la position du clic par rapport au début de la timeline
    const x = event.clientX - rect.left;
    const time = x / this.scale;
    
    this.seek.emit(time);
  }
}