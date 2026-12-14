import {
  Component,
  OnDestroy,
  TemplateRef,
  computed,
  contentChild,
  inject,
  input,
  output,
} from '@angular/core';
import { MODAL_INSTANCE, PortalInstance } from '../portal/portal-context.provider';
import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';

import { ButtonDirective } from '../../directives/button/button.directive';
import { IMAGES } from '../../constants/images';
import { ModalContentService } from './modal-content.service';

@Component({
  selector: 'app-modal-content',
  imports: [ButtonDirective, NgOptimizedImage, NgTemplateOutlet],
  templateUrl: './modal-content.component.html',
  styleUrl: './modal-content.component.scss',
  host: {
    '[style.--modal-width]': 'modalWidth()',
  },
})
export class ModalContentComponent implements OnDestroy {
  readonly title = input<string>('');
  readonly confirmButtonLabel = input<string>('Confirm');
  readonly hasDismiss = input<boolean>(true);
  readonly dismiss = output<void>();
  readonly confirm = output<void>();

  private readonly modalContentService = inject(ModalContentService);

  readonly modalWidth = computed(() => `${this.modalContentService.modalWidth()}px`);

  readonly CLOSE_ICON = IMAGES.CLOSE_ICON;

  readonly modalContent = contentChild<TemplateRef<any>>('modalContent');

  ngOnDestroy(): void {
    this.modalContentService.resetModalWidth();
  }
}
