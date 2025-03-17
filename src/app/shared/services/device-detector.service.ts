import { DeviceType } from '../enums/device-type'
import { DeviceDetectorService as ngxDeviceDetectorService, DeviceType as ngxDeviceType } from 'ngx-device-detector'
import { Injectable } from '@angular/core'

@Injectable()
export class DeviceDetectorService {
  constructor(private readonly ngxDeviceDetectorService: ngxDeviceDetectorService) {}

  public getDeviceType(): DeviceType {
    const deviceType: string = this.ngxDeviceDetectorService.getDeviceInfo().deviceType
    switch (deviceType) {
      case ngxDeviceType.Desktop:
        return DeviceType.DESKTOP
      case ngxDeviceType.Tablet:
      case ngxDeviceType.Mobile:
      case ngxDeviceType.Unknown:
      default:
        return DeviceType.OTHER
    }
  }
}
