import { ElementRef, Injectable, computed, signal } from '@angular/core';

@Injectable()
export class InputColorPickerService {
  readonly h = signal<number>(0);
  readonly s = signal<number>(100);
  readonly v = signal<number>(100);

  readonly cursorX = signal<number>(0);
  readonly cursorY = signal<number>(0);
  readonly hueCursorX = signal<number>(0);

  readonly rgb = computed(() => this.hsvToRgb(this.h(), this.s(), this.v()));
  readonly r = computed(() => this.rgb().r);
  readonly g = computed(() => this.rgb().g);
  readonly b = computed(() => this.rgb().b);

  readonly hex = computed(() => this.rgbToHex(this.r(), this.g(), this.b()));
  readonly color = computed(() => this.hex());
  readonly currentHueColor = computed(() => `hsl(${this.h()}, 100%, 50%)`);

  setColorFromHex(
    hex: string,
    palette?: ElementRef<HTMLDivElement>,
    hueSlider?: ElementRef<HTMLDivElement>,
  ) {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return;
    this.setColorFromRgb(rgb.r, rgb.g, rgb.b, palette, hueSlider);
  }

  setColorFromRgb(
    r: number,
    g: number,
    b: number,
    palette?: ElementRef<HTMLDivElement>,
    hueSlider?: ElementRef<HTMLDivElement>,
  ) {
    const hsv = this.rgbToHsv(r, g, b);
    this.h.set(hsv.h);
    this.s.set(hsv.s);
    this.v.set(hsv.v);

    this.updateCursorsFromHsv(palette, hueSlider);
  }

  updatePaletteColor(event: MouseEvent, palette: ElementRef<HTMLDivElement>) {
    const rect = palette.nativeElement.getBoundingClientRect();

    const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(event.clientY - rect.top, rect.height));

    this.cursorX.set(x);
    this.cursorY.set(y);

    this.s.set(Math.round((x / rect.width) * 100));
    this.v.set(Math.round(100 - (y / rect.height) * 100));
  }

  updateHue(event: MouseEvent, hueSlider: ElementRef<HTMLDivElement>) {
    const rect = hueSlider.nativeElement.getBoundingClientRect();
    const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));

    this.hueCursorX.set(x);
    this.h.set(Math.round((x / rect.width) * 360));
  }

  private updateCursorsFromHsv(
    palette?: ElementRef<HTMLDivElement>,
    hueSlider?: ElementRef<HTMLDivElement>,
  ) {
    const paletteWidth = palette?.nativeElement.offsetWidth || 250;
    const paletteHeight = palette?.nativeElement.offsetHeight || 250;
    const sliderWidth = hueSlider?.nativeElement.offsetWidth || 250;

    this.cursorX.set((this.s() / 100) * paletteWidth);
    this.cursorY.set((1 - this.v() / 100) * paletteHeight);
    this.hueCursorX.set((this.h() / 360) * sliderWidth);
  }

  // --- Algorytmy konwersji ---

  private hsvToRgb(h: number, s: number, v: number): { r: number; g: number; b: number } {
    const saturation = s / 100;
    const value = v / 100;

    const k = (n: number) => (n + h / 60) % 6;
    const f = (n: number) => value - value * saturation * Math.max(0, Math.min(k(n), 4 - k(n), 1));

    return {
      r: Math.round(255 * f(5)),
      g: Math.round(255 * f(3)),
      b: Math.round(255 * f(1)),
    };
  }

  private rgbToHex(r: number, g: number, b: number): string {
    const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    let cleanHex = hex.replace('#', '').trim();
    if (cleanHex.length === 3) {
      cleanHex = cleanHex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (cleanHex.length !== 6 || !/^[0-9A-Fa-f]{6}$/.test(cleanHex)) return null;

    return {
      r: parseInt(cleanHex.substring(0, 2), 16),
      g: parseInt(cleanHex.substring(2, 4), 16),
      b: parseInt(cleanHex.substring(4, 6), 16),
    };
  }

  private rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;

    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    const delta = max - min;

    let h = 0;
    const s = max === 0 ? 0 : delta / max;
    const v = max;

    if (delta !== 0) {
      if (max === rNorm) {
        h = ((gNorm - bNorm) / delta) % 6;
      } else if (max === gNorm) {
        h = (bNorm - rNorm) / delta + 2;
      } else {
        h = (rNorm - gNorm) / delta + 4;
      }
      h = Math.round(h * 60);
      if (h < 0) h += 360;
    }

    return {
      h,
      s: Math.round(s * 100),
      v: Math.round(v * 100),
    };
  }
}
