import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
  computed,
  effect,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';

import { HexFormatDirective } from 'src/app/core/directives/hex-format.directive';
import { InputColorPickerService } from './input-color-picker.service';
import { InputNumberComponent } from '../input-number/input-number.component';
import { InputTextComponent } from '../input-text/input-text.component';

@Component({
  selector: 'app-input-color-picker',
  imports: [InputNumberComponent, InputTextComponent, HexFormatDirective],
  templateUrl: './input-color-picker.component.html',
  styleUrl: './input-color-picker.component.scss',
  providers: [InputColorPickerService],
})
export class InputColorPickerComponent implements AfterViewInit {
  @ViewChild('palette') palette!: ElementRef<HTMLDivElement>;
  @ViewChild('hueSlider') hueSlider!: ElementRef<HTMLDivElement>;

  readonly paletteCanvas = viewChild<ElementRef<HTMLCanvasElement>>('paletteCanvas');
  readonly hueCanvas = viewChild<ElementRef<HTMLCanvasElement>>('hueCanvas');

  initialColor = input<string>('#FFFFFF');
  emitColor = output<string>();

  private readonly inputColorPickerService = inject(InputColorPickerService);

  readonly cursorX = this.inputColorPickerService.cursorX;
  readonly cursorY = this.inputColorPickerService.cursorY;
  readonly hueCursorX = this.inputColorPickerService.hueCursorX;

  readonly color = this.inputColorPickerService.color;

  readonly r = computed(() => `${this.inputColorPickerService.r()}`);
  readonly g = computed(() => `${this.inputColorPickerService.g()}`);
  readonly b = computed(() => `${this.inputColorPickerService.b()}`);
  readonly hex = this.inputColorPickerService.hex;

  private isDraggingPalette = false;
  private isDraggingHue = false;

  constructor() {
    effect(() => {
      const canvas = this.paletteCanvas()?.nativeElement;
      const h = this.inputColorPickerService.h();
      if (canvas) {
        this.drawPalette(canvas, h);
      }
    });

    effect(() => {
      const canvas = this.hueCanvas()?.nativeElement;
      if (canvas) {
        this.drawHueSlider(canvas);
      }
    });

    effect(() => {
      const hex = this.initialColor();
      untracked(() => {
        this.onHexChange(hex);
      });
    });
  }

  ngAfterViewInit() {
    this.inputColorPickerService.setColorFromHex(this.initialColor(), this.palette, this.hueSlider);
  }

  // --- RENDEROWANIE CANVAS ---

  private drawPalette(canvas: HTMLCanvasElement, hue: number) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const { width, height } = canvas;

    // Krok 1: Wypełnienie płótna bazowym kolorem HSL
    ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
    ctx.fillRect(0, 0, width, height);

    // Krok 2: Nałożenie gradientu bieli (poziomo: od pełnej bieli dozezroczystości)
    const whiteGrad = ctx.createLinearGradient(0, 0, width, 0);
    whiteGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    whiteGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, width, height);

    // Krok 3: Nałożenie gradientu czerni (pionowo: od przezroczystości do pełnej czerni)
    const blackGrad = ctx.createLinearGradient(0, 0, 0, height);
    blackGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    blackGrad.addColorStop(1, 'rgba(0, 0, 0, 1)');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, width, height);
  }

  private drawHueSlider(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const { width, height } = canvas;

    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, '#FF0000');
    grad.addColorStop(1 / 6, '#FFFF00');
    grad.addColorStop(2 / 6, '#00FF00');
    grad.addColorStop(3 / 6, '#00FFFF');
    grad.addColorStop(4 / 6, '#0000FF');
    grad.addColorStop(5 / 6, '#FF00FF');
    grad.addColorStop(1, '#FF0000');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // --- LOGIKA EVENTÓW (bez zmian) ---

  onRChange(_val: string) {
    const val = parseInt(_val);
    if (isNaN(val) || val < 0 || val > 255) return;
    this.inputColorPickerService.setColorFromRgb(
      val,
      parseInt(this.g()),
      parseInt(this.b()),
      this.palette,
      this.hueSlider,
    );
    this.emitColor.emit(this.color());
  }

  onGChange(_val: string) {
    const val = parseInt(_val);
    if (isNaN(val) || val < 0 || val > 255) return;
    this.inputColorPickerService.setColorFromRgb(
      parseInt(this.r()),
      val,
      parseInt(this.b()),
      this.palette,
      this.hueSlider,
    );
    this.emitColor.emit(this.color());
  }

  onBChange(_val: string) {
    const val = parseInt(_val);
    if (isNaN(val) || val < 0 || val > 255) return;
    this.inputColorPickerService.setColorFromRgb(
      parseInt(this.r()),
      parseInt(this.g()),
      val,
      this.palette,
      this.hueSlider,
    );
    this.emitColor.emit(this.color());
  }

  onHexChange(val: string) {
    if (!val || !this.isValidHex(val)) return;
    this.inputColorPickerService.setColorFromHex(val, this.palette, this.hueSlider);
    this.emitColor.emit(this.color());
  }

  private isValidHex(hex: string): boolean {
    return /^#?[0-9A-Fa-f]{6}$/.test(hex.trim());
  }

  startDragPalette(event: MouseEvent) {
    event.preventDefault();
    this.isDraggingPalette = true;
    this.inputColorPickerService.updatePaletteColor(event, this.palette);
  }

  startDragHue(event: MouseEvent) {
    event.preventDefault();
    this.isDraggingHue = true;
    this.inputColorPickerService.updateHue(event, this.hueSlider);
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (this.isDraggingPalette)
      this.inputColorPickerService.updatePaletteColor(event, this.palette);
    if (this.isDraggingHue) this.inputColorPickerService.updateHue(event, this.hueSlider);
  }

  @HostListener('window:mouseup')
  onMouseUp() {
    if (this.isDraggingPalette || this.isDraggingHue) {
      this.isDraggingPalette = false;
      this.isDraggingHue = false;
      this.emitColor.emit(this.color());
    }
  }
}
