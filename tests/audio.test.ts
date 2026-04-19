import { AudioConvertSchema } from '../src/utils/validators';
import { isValidAudioFormat } from '../src/services/audioConverter';

describe('Audio Conversion', () => {
  describe('AudioConvertSchema validation', () => {
    it('should validate a valid audio conversion request with url', () => {
      const input = {
        input: { url: 'https://example.com/audio.mp3' },
        outputFormat: 'wav',
      };
      const result = AudioConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should validate a valid audio conversion request with base64 data', () => {
      const input = {
        input: { data: 'data:audio/mp3;base64,SUQzBAAAAAAAIQFTQC0IAAAC' },
        outputFormat: 'flac',
      };
      const result = AudioConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should reject request without input', () => {
      const input = {
        outputFormat: 'mp3',
      };
      const result = AudioConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should reject invalid output format', () => {
      const input = {
        input: { url: 'https://example.com/audio.mp3' },
        outputFormat: 'midi',
      };
      const result = AudioConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should apply default bitrate and sample rate', () => {
      const input = {
        input: { url: 'https://example.com/audio.mp3' },
        outputFormat: 'aac',
      };
      const result = AudioConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.bitrate).toBe('192k');
        expect(result.data.sampleRate).toBe('44100');
      }
    });

    it('should accept valid bitrate and sample rate', () => {
      const input = {
        input: { url: 'https://example.com/audio.mp3' },
        outputFormat: 'ogg',
        bitrate: '320k',
        sampleRate: '48000',
      };
      const result = AudioConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should reject invalid bitrate', () => {
      const input = {
        input: { url: 'https://example.com/audio.mp3' },
        outputFormat: 'mp3',
        bitrate: '500k',
      };
      const result = AudioConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });

  describe('isValidAudioFormat', () => {
    it('should return true for valid audio formats', () => {
      expect(isValidAudioFormat('mp3')).toBe(true);
      expect(isValidAudioFormat('wav')).toBe(true);
      expect(isValidAudioFormat('ogg')).toBe(true);
      expect(isValidAudioFormat('flac')).toBe(true);
      expect(isValidAudioFormat('aac')).toBe(true);
    });

    it('should return false for invalid audio formats', () => {
      expect(isValidAudioFormat('midi')).toBe(false);
      expect(isValidAudioFormat('wma')).toBe(false);
      expect(isValidAudioFormat('aiff')).toBe(false);
    });
  });
});
