import { CanActivateFn, Router, UrlTree } from '@angular/router'
import { DeviceDetectorService, DeviceInfo } from 'ngx-device-detector'
import { inject, Injectable } from '@angular/core'
import { Paths } from '../../app-routing.module'

@Injectable({
  providedIn: 'root',
})
class RedirectToStandaloneShelfGuard {
  public redirectToStandaloneShelfIfNotDesktop(deviceDetectorService: DeviceDetectorService, router: Router): boolean | UrlTree {
    const deviceInfo: DeviceInfo = deviceDetectorService.getDeviceInfo()

    if (deviceInfo.deviceType === 'desktop' && !deviceInfo.device.includes('ipad')) {
      return true
    }

    return router.parseUrl(Paths.STANDALONE_SHELF)
  }
}

export const desktopGuard: CanActivateFn = () => {
  return inject(RedirectToStandaloneShelfGuard).redirectToStandaloneShelfIfNotDesktop(inject(DeviceDetectorService), inject(Router))
}
