import { Injectable, Type } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ComponentRegistryService {
  private components = new Map<string, Type<any>>();

  register(name: string, component: Type<any>): void {
    this.components.set(name, component);
  }

  get(name: string): Type<any> | undefined {
    return this.components.get(name);
  }
}
