import { Component, Input, ViewChild, ElementRef, AfterViewInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-video-canvas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './video-canvas.component.html',
  styleUrls: ['./video-canvas.component.scss']
})
export class VideoCanvasComponent implements AfterViewInit, OnChanges {
  @Input() currentFrame: VideoFrame | null = null;
  @ViewChild('videoCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;

  ngAfterViewInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['currentFrame'] && this.currentFrame) {
      this.drawFrame(this.currentFrame);
    }
  }

  private drawFrame(frame: VideoFrame): void {
    if (!this.ctx) return;
    const canvas = this.canvasRef.nativeElement;
    // Nettoyer le canvas avant de dessiner la nouvelle image
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);
    // L'image a été dessinée, on peut la fermer pour libérer la mémoire.
    frame.close();
  }
}