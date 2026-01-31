import QRCode from 'qrcode';

export interface QRCodeOptions {
  size: number;
  margin: number;
  color: {
    dark: string;
    light: string;
  };
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
}

export class QRCodeGenerator {
  private defaultOptions: QRCodeOptions = {
    size: 256,
    margin: 4,
    color: {
      dark: '#000000',
      light: '#FFFFFF'
    },
    errorCorrectionLevel: 'M'
  };

  async generateCreationShareQR(creationId: string, options?: Partial<QRCodeOptions>): Promise<string> {
    const finalOptions = { ...this.defaultOptions, ...options };
    const shareUrl = `${window.location.origin}/share/${creationId}`;
    
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(shareUrl, {
        width: finalOptions.size,
        margin: finalOptions.margin,
        color: finalOptions.color,
        errorCorrectionLevel: finalOptions.errorCorrectionLevel
      });
      
      return qrCodeDataUrl;
    } catch (error) {
      console.error('QR Code generation failed:', error);
      throw new Error('Failed to generate QR code');
    }
  }

  async generateDownloadQR(downloadUrl: string, options?: Partial<QRCodeOptions>): Promise<string> {
    const finalOptions = { ...this.defaultOptions, ...options };
    
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(downloadUrl, {
        width: finalOptions.size,
        margin: finalOptions.margin,
        color: finalOptions.color,
        errorCorrectionLevel: finalOptions.errorCorrectionLevel
      });
      
      return qrCodeDataUrl;
    } catch (error) {
      console.error('Download QR Code generation failed:', error);
      throw new Error('Failed to generate download QR code');
    }
  }

  async generateCustomQR(data: string, options?: Partial<QRCodeOptions>): Promise<string> {
    const finalOptions = { ...this.defaultOptions, ...options };
    
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(data, {
        width: finalOptions.size,
        margin: finalOptions.margin,
        color: finalOptions.color,
        errorCorrectionLevel: finalOptions.errorCorrectionLevel
      });
      
      return qrCodeDataUrl;
    } catch (error) {
      console.error('Custom QR Code generation failed:', error);
      throw new Error('Failed to generate custom QR code');
    }
  }
}

export const qrGenerator = new QRCodeGenerator();