import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ENDPOINTS } from '../constants/ENDPOINTS';
import { EditShortcutForm } from 'src/app/components/edit-shortcut-modal/edit-shortcut-modal.types';
import { HttpClient } from '@angular/common/http';
import { Icon } from '@shared/icon.model';
import { IconResponse } from '@shared/endpoints/icon.model';
import { IconsResponse } from '@shared/endpoints/icons.model';
import { PatchIconEndpointResponse } from '../../../../../shared/endpoints/mark-icon-invalid.model';
import { RemoveIconEndpointResponse } from '@shared/endpoints/remove-icon.model';

@Injectable({
  providedIn: 'root',
})
export class IconsRegistryService {
  private http = inject(HttpClient);

  getAvailableIcons(): Observable<Icon[]> {
    return this.http.get<IconsResponse>(ENDPOINTS.GET['/icons']).pipe(map((res) => res.data ?? []));
  }

  getSingleIcon(id: string): Observable<Icon | null> {
    return this.http
      .get<IconResponse>(ENDPOINTS.GET['/icons/:iconId'](id))
      .pipe(map((res) => res.data ?? null));
  }

  deleteIcon(iconId: string): Observable<RemoveIconEndpointResponse> {
    return this.http.delete<RemoveIconEndpointResponse>(ENDPOINTS.DELETE['/icons/:iconId'](iconId));
  }

  patchIcon(
    iconId: string,
    { name, path, customActions }: EditShortcutForm,
  ): Observable<PatchIconEndpointResponse> {
    const patch = {
      name,
      path,
      customActions,
      invalid: false,
    };
    return this.http.patch<PatchIconEndpointResponse>(
      ENDPOINTS.PATCH['/icons/:iconId'](iconId),
      patch,
    );
  }
}
