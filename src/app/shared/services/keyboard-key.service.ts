import { Injectable } from '@angular/core'

@Injectable()
export abstract class KeyboardKeyService {
  public abstract getActualPhysicalKey(keyCode: string): string
}
