import { CanActivateFn, Router, UrlTree } from '@angular/router'

import { inject, Injectable } from '@angular/core'
import { DeviceType } from '../enums/device-type'
import { DeviceDetectorService } from '../services/device-detector.service'
import { Paths } from '../../paths'

@Injectable({
  providedIn: 'root',
})
class RedirectToStandaloneShelfGuard {
  public redirectToStandaloneShelfIfNotDesktop(deviceDetectorService: DeviceDetectorService, router: Router): boolean | UrlTree {
    const deviceType: DeviceType = deviceDetectorService.getDeviceType()
    if (deviceType === DeviceType.DESKTOP) {
      return true
    }

    return router.parseUrl(Paths.STANDALONE)
  }
}

export const DesktopGuard: CanActivateFn = () => {
  return inject(RedirectToStandaloneShelfGuard).redirectToStandaloneShelfIfNotDesktop(inject(DeviceDetectorService), inject(Router))
}
