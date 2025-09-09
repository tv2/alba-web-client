import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, HostBinding, Input, OnDestroy, OnInit, ViewChild } from '@angular/core'
import { Tv2Action, Tv2GraphicsAction, Tv2VideoClipAction } from '../../../shared/models/tv2-action'
import { ConfigurationService } from '../../../shared/services/configuration.service'
import { StudioConfiguration } from '../../../shared/models/studio-configuration'
import { TooltipMetadata, TooltipDirective } from '../../../shared/directives/tooltip.directive'
import { Media } from '../../../shared/services/media'
import { MediaStateService } from '../../../shared/services/media-state.service'
import { Subject, takeUntil } from 'rxjs'
import { DeviceType } from '../../../shared/enums/device-type'
import { DeviceDetectorService } from '../../../shared/services/device-detector.service'
import { PlayoutContentType } from '../../../core/enums/playout-content-type'
import { Router } from '@angular/router'
import { Paths } from '../../../app-routing.module'
import { NgIf, NgOptimizedImage } from '@angular/common';
import { VideoHoverScrubComponent } from '../../../shared/components/video-hover-scrub/video-hover-scrub.component';

const ASPECT_RATIO: number = 16 / 9
const THUMBNAIL_URL_PART: string = '/media/thumbnail/'

@Component({
    selector: 'alba-tv2-action-card',
    templateUrl: './tv2-action-card.component.html',
    styleUrls: ['./tv2-action-card.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [
        NgIf,
        NgOptimizedImage,
        TooltipDirective,
        VideoHoverScrubComponent,
    ],
})
export class Tv2ActionCardComponent implements OnInit, OnDestroy {
  @Input()
  public action: Tv2Action

  @ViewChild('title')
  public titleRef: ElementRef

  @Input()
  @HostBinding('class.has-piece-on-air')
  public hasPieceOnAir: boolean = false

  public videoClipThumbnailUrl: string = ''
  public positionInVideoInMs: number = 0

  protected deviceType: DeviceType
  protected currentRoute: string

  private media?: Media
  private studioConfiguration?: StudioConfiguration

  private readonly unsubscribeSubject: Subject<void> = new Subject()

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly elementRef: ElementRef,
    private readonly mediateStateService: MediaStateService,
    private readonly deviceDetectorService: DeviceDetectorService,
    private readonly router: Router
  ) {}

  public ngOnInit(): void {
    if (this.isVideoClipAction(this.action)) {
      this.configurationService
        .getStudioConfiguration()
        .pipe(takeUntil(this.unsubscribeSubject))
        .subscribe(studioConfiguration => {
          this.studioConfiguration = studioConfiguration
          this.updateVideoClipThumbnailUrl()
        })
    }
    this.subscribeToMedia()
    this.setDeviceType()
    this.currentRoute = this.router.url
  }

  private updateVideoClipThumbnailUrl(): void {
    if (!this.isVideoClipAction(this.action) || !this.studioConfiguration || !this.studioConfiguration.settings.mediaPreviewUrl) {
      return
    }

    const videoClipAction: Tv2VideoClipAction = this.action as Tv2VideoClipAction
    this.videoClipThumbnailUrl = `${this.studioConfiguration.settings.mediaPreviewUrl}${THUMBNAIL_URL_PART}${videoClipAction.metadata.fileName}`
    this.changeDetectorRef.detectChanges()
  }

  private subscribeToMedia(): void {
    if (!this.isActionWithMedia()) {
      return
    }
    this.mediateStateService
      .subscribeToMedia(this.getMediaSourceName())
      .pipe(takeUntil(this.unsubscribeSubject))
      .subscribe(media => {
        this.media = media
      })
  }

  private isActionWithMedia(): boolean {
    if (this.isVideoClipAction(this.action)) {
      return true
    }

    if (this.isGraphicsAction(this.action)) {
      return !!this.action.metadata.sourceName
    }
    return false
  }

  private isGraphicsAction(action: Tv2Action): action is Tv2GraphicsAction {
    return action.metadata.playoutContent.type === PlayoutContentType.GRAPHICS
  }

  private getMediaSourceName(): string {
    if (this.isVideoClipAction(this.action)) {
      return this.action.metadata.fileName
    }
    if (this.isGraphicsAction(this.action) && this.action.metadata.sourceName) {
      return this.action.metadata.sourceName
    }
    throw new Error("Trying to fetch Media SourceName from an Action that doesn't have Media")
  }

  private setDeviceType(): void {
    this.deviceType = this.deviceDetectorService.getDeviceType()
  }

  public getThumbnailHeight(): number {
    return this.elementRef.nativeElement.offsetHeight - this.titleRef.nativeElement.offsetHeight
  }

  public getThumbnailWidth(): number {
    return this.getThumbnailHeight() * ASPECT_RATIO
  }

  @HostBinding('class')
  public get getPieceTypeModifierClass(): string {
    return this.getActionContentType()
  }

  @HostBinding('class.missing-source')
  public get isMediaMissing(): boolean {
    return this.isActionWithMedia() && !this.media
  }

  private getActionContentType(): string {
    return this.action.metadata.playoutContent.type.toLowerCase().replace('_', '-')
  }

  public isVideoClipAction(action: Tv2Action): action is Tv2VideoClipAction {
    return action.metadata.playoutContent.type === PlayoutContentType.VIDEO_CLIP
  }

  public getVideoClipFilename(): string {
    if (!this.isVideoClipAction(this.action)) {
      return ''
    }
    return this.action.metadata.fileName
  }

  public updatePositionInVideo(tooltipMetadata: TooltipMetadata): void {
    const videoLengthInPixels: number = this.elementRef.nativeElement.offsetWidth
    const positionInVideoInPercent: number = tooltipMetadata.horizontalOffsetInPixels / videoLengthInPixels
    this.positionInVideoInMs = Math.round((this.media?.duration ?? 0) * positionInVideoInPercent)
  }

  protected isDesktop(): boolean {
    return this.deviceType === DeviceType.DESKTOP
  }

  public existsInStandaloneShelf(): boolean {
    return this.currentRoute === `/${Paths.STANDALONE}`
  }

  public ngOnDestroy(): void {
    this.unsubscribeSubject.next()
    this.unsubscribeSubject.complete()
  }
}
