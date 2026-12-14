import { Component, inject } from '@angular/core';
import { MODAL_INSTANCE, PortalInstance } from '../portal/portal-context.provider';

import { ModalComponent } from '../modal/modal.component';
import { ModalContentComponent } from '../modal-content/modal-content.component';

@Component({
  selector: 'app-confirmation-modal',
  imports: [ModalComponent, ModalContentComponent],
  templateUrl: './confirmation-modal.component.html',
  styleUrl: './confirmation-modal.component.scss',
})
export class ConfirmationModalComponent {
  // TODO dokończę może kiedyś się przyda ale na razie nie trzeba xd
  readonly instance = inject<PortalInstance>(MODAL_INSTANCE);
}
