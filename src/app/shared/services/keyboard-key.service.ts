import { Injectable } from '@angular/core'

@Injectable()
export abstract class KeyboardKeyService {
  public abstract getPhysicalKey(keyCode: string): string
}
