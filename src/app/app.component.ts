import { Component, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

import { EditorService, TimelineRow } from './editor.service';
import { EditorControlsComponent } from './editor-controls/editor-controls.component';
import { TimelineComponent } from './timeline/timeline.component';
import { loadFile } from './utils';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, EditorControlsComponent, TimelineComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasContainer') canvasContainer!: ElementRef<HTMLDivElement>;

  // Observables liés directement au service
  isPlaying$: Observable<boolean>;
  timelineData$: Observable<TimelineRow[]>;
  currentTime$: Observable<number>;
  
  // NOUVEAU : Lier l'état d'exportation
  isExporting$: Observable<boolean>;

  constructor(private editorService: EditorService) {
    this.isPlaying$ = this.editorService.isPlaying$;
    this.timelineData$ = this.editorService.timelineData$;
    this.currentTime$ = this.editorService.currentTime$;
    
    // NOUVEAU : Initialiser l'observable
    this.isExporting$ = this.editorService.isExporting$;
  }

  ngAfterViewInit(): void {
    this.editorService.init(this.canvasContainer.nativeElement);
  }

  ngOnDestroy(): void {
    this.editorService.destroy();
  }

  // Gère les événements du composant de contrôle
  async handleAdd(type: 'video' | 'audio' | 'image' | 'text'): Promise<void> {
    if (type === 'text') {
      await this.editorService.addClip(type);
    } else {
      try {
        const acceptTypes = {
          video: { 'video/*': ['.mp4', '.mov', '.webm'] },
          audio: { 'audio/*': ['.mp3', '.m4a', '.wav'] },
          image: { 'image/*': ['.png', '.jpg', '.jpeg', '.gif'] },
        };
        const file = await loadFile(acceptTypes[type]);
        await this.editorService.addClip(type, file.stream());
      } catch (e) {
        console.log('File selection cancelled.');
      }
    }
  }

  handlePlayPause(): void {
    this.editorService.playPause();
  }

  handleSeek(time: number): void {
    this.editorService.seek(time);
  }

  handleExport(): void {
    this.editorService.exportVideo();
  }
}