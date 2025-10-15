import { Injectable, OnDestroy } from '@angular/core';
import { AVCanvas } from '@webav/av-canvas';
import { AudioClip, ImgClip, MP4Clip, VisibleSprite, renderTxt2ImgBitmap } from '@webav/av-cliper';
import { BehaviorSubject } from 'rxjs';
import { createFileWriter } from './utils';

// Interfaces pour structurer les données de la timeline
export interface TimelineAction {
  id: string;
  start: number; // en secondes
  end: number;   // en secondes
  name: string;
}

export interface TimelineRow {
  id: string;
  actions: TimelineAction[];
}

@Injectable({
  providedIn: 'root'
})
export class EditorService implements OnDestroy {
  private avCanvas: AVCanvas | null = null;
  private actionSpriteMap = new WeakMap<TimelineAction, VisibleSprite>();
  private playheadTime = 0;

  // Observables pour que l'interface utilisateur s'abonne à l'état de l'éditeur
  public timelineData$ = new BehaviorSubject<TimelineRow[]>([
    { id: 'video', actions: [] },
    { id: 'audio', actions: [] },
    { id: 'image', actions: [] },
    { id: 'text', actions: [] },
  ]);
  public isPlaying$ = new BehaviorSubject<boolean>(false);
  public currentTime$ = new BehaviorSubject<number>(0);
  
  // NOUVEAU : Un état pour savoir si l'exportation est en cours
  public isExporting$ = new BehaviorSubject<boolean>(false);

  constructor() { }

  // Initialise le canvas dans un conteneur HTML fourni par un composant
  init(container: HTMLDivElement): void {
    if (this.avCanvas) this.avCanvas.destroy();

    this.avCanvas = new AVCanvas(container, {
      bgColor: '#000',
      width: 1280,
      height: 720,
    });

    this.avCanvas.on('timeupdate', time => {
      this.playheadTime = time / 1e6;
      this.currentTime$.next(this.playheadTime);
    });
    this.avCanvas.on('playing', () => this.isPlaying$.next(true));
    this.avCanvas.on('paused', () => this.isPlaying$.next(false));
  }

  ngOnDestroy(): void {
    this.destroy();
  }

  destroy(): void {
    this.avCanvas?.destroy();
  }

  // --- ACTIONS DE LECTURE ---
  async playPause(): Promise<void> {
    if (!this.avCanvas) return;
    if (this.isPlaying$.value) {
      this.avCanvas.pause();
    } else {
      // Reprend la lecture à la position actuelle du curseur
      await this.avCanvas.play({ start: this.playheadTime * 1e6 });
    }
  }

  seek(time: number): void {
    if (!this.avCanvas) return;
    this.avCanvas.previewFrame(time * 1e6);
    this.currentTime$.next(time);
  }

  // --- ACTIONS DE CLIP ---
  async addClip(type: 'video' | 'audio' | 'image' | 'text', stream?: ReadableStream): Promise<void> {
    if (!this.avCanvas) return;
    let clip;
    let trackId = type;
    let name = type.charAt(0).toUpperCase() + type.slice(1);

    switch (type) {
      case 'video': clip = new MP4Clip(stream!); break;
      case 'audio': clip = new AudioClip(stream!); break;
      case 'image': clip = new ImgClip(stream!); break;
      case 'text':
        clip = new ImgClip(await renderTxt2ImgBitmap('Exemple de Texte', 'font-size: 80px; color: white; text-shadow: 2px 2px 4px black;'));
        break;
    }

    const sprite = new VisibleSprite(clip);
    await this.avCanvas.addSprite(sprite);
    this._addSpriteToTimelineData(trackId, sprite, name);
  }
  
  // --- ACTION D'EXPORTATION CORRIGÉE ---
  async exportVideo(): Promise<void> {
    if (!this.avCanvas || this.isExporting$.value) return;

    try {
      // ÉTAPE 1 : Demander le fichier à l'utilisateur IMMÉDIATEMENT.
      const writer = await createFileWriter();
      
      // ÉTAPE 2 : Commencer le travail lourd et mettre à jour l'état.
      this.isExporting$.next(true);

      const combinator = await this.avCanvas.createCombinator();
      await combinator.output().pipeTo(writer);
      
      alert('Exportation terminée avec succès !');

    } catch (error) {
      console.error('Export failed:', error);
      // Ne pas afficher d'alerte si l'utilisateur a simplement annulé la boîte de dialogue
      if ((error as DOMException).name !== 'AbortError') {
        alert("L'exportation a échoué. Voir la console pour plus de détails.");
      }
    } finally {
      // ÉTAPE 3 : Toujours réinitialiser l'état d'exportation.
      this.isExporting$.next(false);
    }
  }

  private _addSpriteToTimelineData(trackId: string, sprite: VisibleSprite, name: string): void {
    const currentTimeline = this.timelineData$.value;
    const track = currentTimeline.find(t => t.id === trackId);
    if (!track) return;

    const newStartOffset = Math.max(...track.actions.map(a => a.end), 0) * 1e6;
    sprite.time.offset = newStartOffset;

    if (sprite.time.duration === Infinity) {
      sprite.time.duration = 5 * 1e6;
    }

    const action: TimelineAction = {
      id: Math.random().toString(36).substr(2, 9),
      start: sprite.time.offset / 1e6,
      end: (sprite.time.offset + sprite.time.duration) / 1e6,
      name,
    };

    this.actionSpriteMap.set(action, sprite);
    track.actions.push(action);
    this.timelineData$.next([...currentTimeline]);
  }
}