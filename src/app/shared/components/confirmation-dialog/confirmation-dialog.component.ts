import { Component, HostBinding, Inject } from '@angular/core'
import { StronglyTypedDialog } from '../../directives/strongly-typed-dialog.directive'
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogContent, MatDialogActions } from '@angular/material/dialog'
import { Icon, IconSize } from '../../enums/icon'
import { RowComponent } from '../row/row.component';
import { SpacerComponent } from '../spacer/spacer.component';
import { IconButtonComponent } from '../icon-button/icon-button.component';
import { NgClass } from '@angular/common';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { ButtonComponent } from '../button/button.component';

export enum DialogSeverity {
  INFO = 'INFO',
  DANGER = 'DANGER',
}

export enum DialogColorScheme {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
}

export interface ConfirmationDialogData {
  title?: string
  message?: string
  buttonText?: {
    ok: string
    cancel?: string
  }
  severity?: DialogSeverity
  theme?: DialogColorScheme
}

@Component({
    selector: 'alba-confirmation-dialog',
    templateUrl: './confirmation-dialog.component.html',
    styleUrls: ['./confirmation-dialog.component.scss'],
    standalone: true,
    imports: [
        RowComponent,
        SpacerComponent,
        IconButtonComponent,
        NgClass,
        CdkScrollable,
        MatDialogContent,
        MatDialogActions,
        ButtonComponent,
    ],
})
export class ConfirmationDialogComponent extends StronglyTypedDialog<ConfirmationDialogData, boolean> {
  public title: string = $localize`confirmation-dialog.are-you-sure.title`
  public message: string = ''
  public okButtonText: string = $localize`confirmation-dialog.yes.button`
  public cancelButtonText: string = $localize`confirmation-dialog.cancel.button`
  public theme: DialogColorScheme
  public severity: DialogSeverity

  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  @HostBinding('class')
  public get severityClass(): string {
    return this.severity.toLowerCase()
  }

  public get confirmButtonColor(): 'PRIMARY' | 'DANGER' {
    switch (this.severity) {
      case DialogSeverity.DANGER:
        return 'DANGER'
      default:
        return 'PRIMARY'
    }
  }

  public get cancelButtonColor(): 'STANDARD' | 'DARK' {
    switch (this.theme) {
      case DialogColorScheme.DARK:
        return 'DARK'
      default:
        return 'STANDARD'
    }
  }

  constructor(@Inject(MAT_DIALOG_DATA) data: ConfirmationDialogData, dialogRef: MatDialogRef<StronglyTypedDialog<ConfirmationDialogData, boolean>, boolean>) {
    super(data, dialogRef)
    if (!data) {
      return
    }
    this.title = data.title ?? this.title
    this.message = data.message ?? this.message
    this.okButtonText = data.buttonText?.ok ?? this.okButtonText
    this.cancelButtonText = data.buttonText?.cancel ?? this.cancelButtonText
    this.severity = data.severity ?? DialogSeverity.INFO
    this.theme = data.theme ?? DialogColorScheme.LIGHT
  }

  public confirmDialog(): void {
    this.dialogRef.close(true)
  }

  public cancelDialog(): void {
    this.dialogRef.close(false)
  }
}
