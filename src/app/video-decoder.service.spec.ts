import { TestBed } from '@angular/core/testing';

import { VideoDecoderService } from './video-decoder.service';

describe('VideoDecoderService', () => {
  let service: VideoDecoderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VideoDecoderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
