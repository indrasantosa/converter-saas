import { VideoConvertSchema } from '../src/utils/validators';
import { isValidVideoFormat } from '../src/services/videoConverter';

describe('Video Conversion', () => {
  describe('VideoConvertSchema validation', () => {
    it('should validate a valid video conversion request with url', () => {
      const input = {
        input: { url: 'https://example.com/video.mp4' },
        outputFormat: 'webm',
      };
      const result = VideoConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should validate a valid video conversion request with base64 data', () => {
      const input = {
        input: { data: 'data:video/mp4;base64,AAAAHGZ0eXBpc29tAAACAGlzb21pc28' },
        outputFormat: 'mov',
      };
      const result = VideoConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should reject request without input', () => {
      const input = {
        outputFormat: 'mp4',
      };
      const result = VideoConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should reject invalid output format', () => {
      const input = {
        input: { url: 'https://example.com/video.mp4' },
        outputFormat: 'flv',
      };
      const result = VideoConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should apply default resolution, framerate, and bitrate', () => {
      const input = {
        input: { url: 'https://example.com/video.mp4' },
        outputFormat: 'mkv',
      };
      const result = VideoConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.resolution).toBe('original');
        expect(result.data.framerate).toBe('30');
        expect(result.data.bitrate).toBe('2M');
      }
    });

    it('should accept valid resolution, framerate, and bitrate', () => {
      const input = {
        input: { url: 'https://example.com/video.mp4' },
        outputFormat: 'avi',
        resolution: '1080p',
        framerate: '60',
        bitrate: '10M',
      };
      const result = VideoConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should reject invalid resolution', () => {
      const input = {
        input: { url: 'https://example.com/video.mp4' },
        outputFormat: 'mp4',
        resolution: '4k',
      };
      const result = VideoConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should reject invalid framerate', () => {
      const input = {
        input: { url: 'https://example.com/video.mp4' },
        outputFormat: 'mp4',
        framerate: '120',
      };
      const result = VideoConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });

  describe('isValidVideoFormat', () => {
    it('should return true for valid video formats', () => {
      expect(isValidVideoFormat('mp4')).toBe(true);
      expect(isValidVideoFormat('webm')).toBe(true);
      expect(isValidVideoFormat('mov')).toBe(true);
      expect(isValidVideoFormat('avi')).toBe(true);
      expect(isValidVideoFormat('mkv')).toBe(true);
    });

    it('should return false for invalid video formats', () => {
      expect(isValidVideoFormat('flv')).toBe(false);
      expect(isValidVideoFormat('wmv')).toBe(false);
      expect(isValidVideoFormat('mpeg')).toBe(false);
    });
  });
});
