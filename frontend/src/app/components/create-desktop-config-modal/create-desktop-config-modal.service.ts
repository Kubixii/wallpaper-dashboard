import {
  CreateDesktopConfigModalForm,
  CreateDesktopConfigModalFormValue,
  CreateDesktopConfigModalRequest,
} from './create-desktop-config-modal.model';
import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';

import { ENDPOINTS } from 'src/app/core/constants/ENDPOINTS';
import { FormGroup } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RegisterDesktopConfigResponse } from '@shared/endpoints/desktop-config.model';

type test = FormGroup['value'];

@Injectable({
  providedIn: 'root',
})
export class CreateDesktopConfigModalService {
  private http = inject(HttpClient);

  prepareRequestData(
    data: Partial<CreateDesktopConfigModalFormValue>,
  ): CreateDesktopConfigModalRequest {
    return {
      availableWidth: parseInt(data.availableWidth ?? '0'),
      availableHeight: parseInt(data.availableHeight ?? '0'),
      zones:
        data.zones?.map(({ zoneWidth, baseWidth, baseHeight, scale, gap }: any) => ({
          zoneWidth: parseInt(zoneWidth ?? '0'),
          baseWidth: parseInt(baseWidth ?? '0'),
          baseHeight: parseInt(baseHeight ?? '0'),
          scale: parseInt(scale ?? '0'),
          gap: parseInt(gap ?? '0'),
        })) ?? [],
    };
  }

  generateGridConfig(
    data: Partial<CreateDesktopConfigModalFormValue>,
  ): Observable<RegisterDesktopConfigResponse> {
    return this.http.post<RegisterDesktopConfigResponse>(
      ENDPOINTS.POST['/desktop-configs'],
      this.prepareRequestData(data),
    );
  }
}
