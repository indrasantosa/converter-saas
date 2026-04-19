import { ImageConvertSchema } from '../src/utils/validators';
import { isValidImageFormat } from '../src/services/imageConverter';

describe('Image Conversion', () => {
  describe('ImageConvertSchema validation', () => {
    it('should validate a valid image conversion request with url', () => {
      const input = {
        input: { url: 'https://example.com/image.png' },
        outputFormat: 'jpg',
      };
      const result = ImageConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should validate a valid image conversion request with base64 data', () => {
      const input = {
        input: { data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' },
        outputFormat: 'webp',
      };
      const result = ImageConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should reject request without input', () => {
      const input = {
        outputFormat: 'jpg',
      };
      const result = ImageConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should reject invalid output format', () => {
      const input = {
        input: { url: 'https://example.com/image.png' },
        outputFormat: 'pdf',
      };
      const result = ImageConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it('should apply default quality and resolution', () => {
      const input = {
        input: { url: 'https://example.com/image.png' },
        outputFormat: 'jpg',
      };
      const result = ImageConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.quality).toBe(90);
        expect(result.data.resolution).toBe('original');
      }
    });

    it('should accept valid quality and resolution', () => {
      const input = {
        input: { url: 'https://example.com/image.png' },
        outputFormat: 'jpg',
        quality: 75,
        resolution: '50%',
      };
      const result = ImageConvertSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it('should reject quality outside 1-100 range', () => {
      const input = {
        input: { url: 'https://example.com/image.png' },
        outputFormat: 'jpg',
        quality: 150,
      };
      const result = ImageConvertSchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });

  describe('isValidImageFormat', () => {
    it('should return true for valid image formats', () => {
      expect(isValidImageFormat('png')).toBe(true);
      expect(isValidImageFormat('jpg')).toBe(true);
      expect(isValidImageFormat('webp')).toBe(true);
      expect(isValidImageFormat('gif')).toBe(true);
      expect(isValidImageFormat('bmp')).toBe(true);
    });

    it('should return false for invalid image formats', () => {
      expect(isValidImageFormat('pdf')).toBe(false);
      expect(isValidImageFormat('svg')).toBe(false);
      expect(isValidImageFormat('tiff')).toBe(false);
    });
  });
});
