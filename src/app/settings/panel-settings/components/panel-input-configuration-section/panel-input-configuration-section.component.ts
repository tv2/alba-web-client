import { Component, Input, OnInit } from '@angular/core'
import { FormControl, FormGroup } from '@angular/forms'
import { PanelCommandType, PanelInputType } from '../../models/panel-input-configuration'
import { PanelFormService } from '../../services/panel-form.service'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogService } from '../../../../shared/services/dialog.service'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { PanelInputModifierStateService } from '../../services/panel-input-modifier-state.service'
import { SelectOption } from '../../../../shared/models/select-option'

const PANEL_TYPE_INPUT_OPTIONS: Map<PanelInputType, PanelCommandType[]> = new Map([
  [PanelInputType.BUTTON, [PanelCommandType.ACTION, PanelCommandType.MODIFIER]],
  [PanelInputType.DISPLAY, [PanelCommandType.DISPLAY]],
  [PanelInputType.BUTTON_WITH_DISPLAY, [PanelCommandType.ACTION, PanelCommandType.MODIFIER]],
  [PanelInputType.LED_DISPLAY, []],
  [PanelInputType.FADER, [PanelCommandType.T_BAR]],
])

@Component({
  selector: 'sofie-panel-input-configuration-section',
  templateUrl: './panel-input-configuration-section.component.html',
  styleUrls: ['./panel-input-configuration-section.component.scss'],
})
export class PanelInputConfigurationSectionComponent implements OnInit {
  @Input()
  public panelInputConfigurationForm: FormGroup | undefined

  protected readonly PanelCommandType = PanelCommandType
  protected readonly Icon = Icon
  protected readonly IconSize = IconSize

  public modifierOptions: SelectOption<string>[] = []

  constructor(
    private readonly panelFormService: PanelFormService,
    private readonly modifierStateService: PanelInputModifierStateService,
    private readonly dialogService: DialogService
  ) {}

  public ngOnInit(): void {
    this.modifierStateService.subscribeToPanelInputModifiers(modifiers => {
      this.modifierOptions = modifiers.map(modifier => {
        return {
          value: modifier.id,
          name: modifier.name,
        }
      })
    })
  }

  public getInputName(): string {
    if (!this.panelInputConfigurationForm) {
      return ''
    }
    return this.panelFormService.getPanelInputConfigurationName(this.panelInputConfigurationForm)
  }

  public getCommandOptions(): PanelCommandType[] {
    return PANEL_TYPE_INPUT_OPTIONS.get(this.getInputType()) ?? []
  }

  public getInputType(): PanelInputType {
    if (!this.panelInputConfigurationForm) {
      return PanelInputType.BUTTON
    }
    return this.panelFormService.getPanelInputConfigurationType(this.panelInputConfigurationForm)
  }

  public getCommandType(): PanelCommandType | undefined {
    if (!this.panelInputConfigurationForm) {
      return undefined
    }
    return this.panelFormService.getPanelCommandType(this.panelInputConfigurationForm)
  }

  public selectOption(option: PanelCommandType): void {
    if (!this.panelInputConfigurationForm) {
      return
    }
    switch (option) {
      case PanelCommandType.ACTION: {
        this.panelFormService.addActionControlsToPanelInputConfigurationForm(this.panelInputConfigurationForm)
        if (this.shouldShowTextField()) {
          this.panelFormService.addTextControlToPanelInputConfigurationForm(this.panelInputConfigurationForm)
        }
        return
      }
      case PanelCommandType.DISPLAY: {
        this.panelFormService.addTextCommandToPanelInputConfigurationForm(this.panelInputConfigurationForm)
        return
      }
      case PanelCommandType.MODIFIER: {
        this.panelFormService.addModifierCommandToPanelInputConfigurationForm(this.panelInputConfigurationForm)
        if (this.shouldShowTextField()) {
          this.panelFormService.addTextControlToPanelInputConfigurationForm(this.panelInputConfigurationForm)
        }
        return
      }
    }
  }

  public clearInputConfigurationControls(): void {
    this.dialogService.createConfirmDialog(
      $localize`panel-input-configuration-section.clear-input.title`,
      $localize`panel-input-configuration-section.clear-input.message`,
      $localize`panel-input-configuration-section.clear-input.confirm-button`,
      () => {
        if (!this.panelInputConfigurationForm) {
          return
        }
        this.panelFormService.clearInputConfigurationControls(this.panelInputConfigurationForm)
      },
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public getActionIdFormControl(): FormControl {
    if (!this.panelInputConfigurationForm) {
      throw new Error('No PanelInputConfigurationForm')
    }
    return this.panelFormService.getActionIdFormControl(this.panelInputConfigurationForm)
  }

  public getActionArgumentsFormControl(): FormControl {
    if (!this.panelInputConfigurationForm) {
      throw new Error('No PanelInputConfigurationForm')
    }
    return this.panelFormService.getActionArgumentsFormControl(this.panelInputConfigurationForm)
  }

  public shouldShowTextField(): boolean {
    return this.getInputType() === PanelInputType.BUTTON_WITH_DISPLAY
  }
}
