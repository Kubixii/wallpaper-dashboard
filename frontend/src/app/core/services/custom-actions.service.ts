import {
  CustomActionRegisterRequest,
  CustomActionResponse,
  CustomActionResponseData,
  CustomActionsResponse,
} from '@shared/endpoints/custom-actions.model';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ENDPOINTS } from '../constants/ENDPOINTS';
import { PortalService } from '../components/portal/portal.service';

@Injectable({
  providedIn: 'root',
})
export class CustomActionsService {
  private http = inject(HttpClient);

  getCustomActions(iconId?: string): Observable<CustomActionResponseData> {
    let params = new HttpParams();
    if (iconId) params = params.append('iconId', iconId);

    return this.http
      .get<CustomActionsResponse>(ENDPOINTS.GET['/custom-actions'], { params })
      .pipe(map((res) => res.data ?? { actions: [], baseTopic: '' }));
  }

  addAction(value: CustomActionRegisterRequest): Observable<CustomActionsResponse> {
    return this.http.post<CustomActionsResponse>(ENDPOINTS.POST['/custom-actions'], value);
  }

  saveAction(id: string, value: CustomActionRegisterRequest): Observable<CustomActionsResponse> {
    return this.http.put<CustomActionsResponse>(
      ENDPOINTS.PUT['/custom-actions/:actionId'](id),
      value,
    );
  }

  executeCustomAction(actionId: string): Observable<CustomActionResponse> {
    return this.http.post<CustomActionResponse>(
      ENDPOINTS.POST['/custom-actions/:actionId/execute'](actionId),
      {},
    );
  }

  deleteAction(actionId: string): Observable<CustomActionsResponse> {
    return this.http.delete<CustomActionsResponse>(
      ENDPOINTS.DELETE['/custom-actions/:actionId'](actionId),
    );
  }
}
