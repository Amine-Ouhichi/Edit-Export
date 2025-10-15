import { Injectable } from '@angular/core';
import { MP4Clip } from '@webav/av-cliper';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VideoDecoderService {
  // BehaviorSubjects pour garder en mémoire l'état actuel
  public isLoading$ = new BehaviorSubject<boolean>(false);
  public isPlaying$ = new BehaviorSubject<boolean>(false);
  public duration$ = new BehaviorSubject<number>(0);
  public currentTime$ = new BehaviorSubject<number>(0);

  // Subject pour émettre les images vidéo
  public frameDecoded$ = new Subject<VideoFrame>();

  private clip: MP4Clip | null = null;
  private audioCtx: AudioContext | null = null;
  private timer: any = null;
  private audioSource: AudioBufferSourceNode | null = null;
  private audioStartAt = 0;

  constructor() { }

  async loadVideo(videoFile: File): Promise<void> {
    this.destroy(); // Nettoyer les ressources d'une vidéo précédente
    this.isLoading$.next(true);

    try {
      this.audioCtx = new AudioContext();
      const stream = videoFile.stream();
      this.clip = new MP4Clip(stream);

      const { duration } = await this.clip.ready;
      this.duration$.next(duration / 1e6); // Convertir en secondes
      await this.seek(0); // Afficher la première image
    } catch (error) {
      console.error('Failed to load video:', error);
      this.destroy();
    } finally {
      this.isLoading$.next(false);
    }
  }

  play(): void {
    if (this.isPlaying$.value || !this.clip) return;

    this.isPlaying$.next(true);
    let isFirstAudioFrame = true;

    this.timer = setInterval(async () => {
      if (!this.clip) return;
      
      const currentTimeMicroseconds = this.currentTime$.value * 1e6;
      const { state, video, audio } = await this.clip.tick(currentTimeMicroseconds);
      
      // Mettre à jour le temps courant
      const newTime = this.currentTime$.value + (1000 / 30 / 1000); // Avancer d'~33ms
      this.currentTime$.next(newTime);
      
      if (state === 'done' || newTime > this.duration$.value) {
        this.pause();
        this.seek(0);
        return;
      }
      
      if (video) this.frameDecoded$.next(video);
      
      if (isFirstAudioFrame) {
        isFirstAudioFrame = false;
        return;
      }
      this.playAudio(audio);
    }, 1000 / 30);
  }

  pause(): void {
    if (!this.isPlaying$.value) return;
    clearInterval(this.timer);
    this.audioSource?.stop();
    this.isPlaying$.next(false);
  }

  async seek(timeInSeconds: number): Promise<void> {
    if (!this.clip) return;
    this.pause();
    this.currentTime$.next(timeInSeconds);

    const timeMicroseconds = timeInSeconds * 1e6;
    const { video } = await this.clip.tick(timeMicroseconds);
    if (video) this.frameDecoded$.next(video);
  }

  destroy(): void {
    this.pause();
    this.clip?.destroy();
    this.audioCtx?.close().catch(console.error);
    this.clip = null;
    this.audioCtx = null;
    this.duration$.next(0);
    this.currentTime$.next(0);
    this.isLoading$.next(false);
    this.isPlaying$.next(false);
  }

  private playAudio(audio: any[]): void {
    if (!this.audioCtx || (audio[0]?.length ?? 0) === 0) return;

    const audioData = audio[0];
    const len = audioData.length;
    const buf = this.audioCtx.createBuffer(2, len, 48000);
    buf.copyToChannel(audioData, 0);
    buf.copyToChannel(audio[1], 1);

    this.audioSource = this.audioCtx.createBufferSource();
    this.audioSource.buffer = buf;
    this.audioSource.connect(this.audioCtx.destination);
    
    this.audioStartAt = Math.max(this.audioCtx.currentTime, this.audioStartAt);
    this.audioSource.start(this.audioStartAt);
    this.audioStartAt += buf.duration;
  }
}