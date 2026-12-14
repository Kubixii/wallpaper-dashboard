import { Injectable, inject } from '@angular/core';

import { ENDPOINTS } from 'src/app/core/constants/ENDPOINTS';
import { ExecuteIconEndpointResponse } from '@shared/endpoints/execute-icon.model';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ShortcutCellService {
  private http = inject(HttpClient);

  executeShortcut(iconId: string): Observable<ExecuteIconEndpointResponse> {
    return this.http.post<ExecuteIconEndpointResponse>(
      ENDPOINTS.POST['/icons/:iconId/execute'](iconId),
      {},
    );
  }
}
