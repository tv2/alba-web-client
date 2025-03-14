import { CanActivateFn, Router, UrlTree } from '@angular/router'
import { DeviceDetectorService, DeviceInfo } from 'ngx-device-detector'
import { inject, Injectable } from '@angular/core'
import { Paths } from '../../app-routing.module'
import { DeviceType } from '../enums/device-type'

@Injectable({
  providedIn: 'root',
})
class RedirectToStandaloneShelfGuard {
  public redirectToStandaloneShelfIfNotDesktop(deviceDetectorService: DeviceDetectorService, router: Router): boolean | UrlTree {
    const deviceInfo: DeviceInfo = deviceDetectorService.getDeviceInfo()

    if (deviceInfo.deviceType === DeviceType.DESKTOP) {
      return true
    }

    return router.parseUrl(Paths.STANDALONE_SHELF)
  }
}

export const DesktopGuard: CanActivateFn = () => {
  return inject(RedirectToStandaloneShelfGuard).redirectToStandaloneShelfIfNotDesktop(inject(DeviceDetectorService), inject(Router))
}
