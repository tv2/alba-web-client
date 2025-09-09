import { Component, Input, OnChanges, OnInit, SimpleChange, SimpleChanges } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { PanelCommandType, PanelInputType } from '../../models/panel-input-configuration'
import { PanelFormService } from '../../services/panel-form.service'
import { Icon, IconSize } from '../../../../shared/enums/icon'
import { DialogService } from '../../../../shared/services/dialog.service'
import { DialogColorScheme, DialogSeverity } from '../../../../shared/components/confirmation-dialog/confirmation-dialog.component'
import { PanelInputModifierStateService } from '../../services/panel-input-modifier-state.service'
import { SelectOption } from '../../../../shared/models/select-option'
import { NgIf, NgSwitch, NgSwitchCase, NgTemplateOutlet, NgSwitchDefault, NgFor, NgClass } from '@angular/common';
import { RowComponent } from '../../../../shared/components/row/row.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { IconButtonComponent } from '../../../../shared/components/icon-button/icon-button.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SelectComponent } from '../../../../shared/components/select/select.component';
import { ActionPickerComponent } from '../../../../shared/components/action-picker/action-picker.component';
import { MacroPickerComponent } from '../../../../shared/components/macro-picker/macro-picker.component';
import { ColorPickerComponent } from '../../../../shared/components/color-picker/color-picker.component';
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { MultiSelectComponent } from '../../../../shared/components/multi-select/multi-select.component';

const PANEL_TYPE_INPUT_OPTIONS: Map<PanelInputType, PanelCommandType[]> = new Map([
  [PanelInputType.BUTTON, [PanelCommandType.ACTION, PanelCommandType.MODIFIER]],
  [PanelInputType.DISPLAY, [PanelCommandType.DISPLAY]],
  [PanelInputType.BUTTON_WITH_DISPLAY, [PanelCommandType.ACTION, PanelCommandType.MODIFIER]],
  [PanelInputType.LED_DISPLAY, []],
  [PanelInputType.FADER, [PanelCommandType.T_BAR]],
])

@Component({
    selector: 'alba-panel-input-configuration-section',
    templateUrl: './panel-input-configuration-section.component.html',
    styleUrls: ['./panel-input-configuration-section.component.scss'],
    standalone: true,
    imports: [
        NgIf,
        RowComponent,
        SpacerComponent,
        IconButtonComponent,
        ReactiveFormsModule,
        NgSwitch,
        NgSwitchCase,
        NgTemplateOutlet,
        NgSwitchDefault,
        NgFor,
        ButtonComponent,
        SelectComponent,
        NgClass,
        ActionPickerComponent,
        MacroPickerComponent,
        ColorPickerComponent,
        TextInputComponent,
        MultiSelectComponent,
    ],
})
export class PanelInputConfigurationSectionComponent implements OnInit, OnChanges {
  @Input()
  public panelInputConfigurationForm: FormGroup | undefined
  @Input()
  public parentForm: FormGroup

  public modifiedPanelInputConfigurationForms: FormGroup[]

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

  public ngOnChanges(changes: SimpleChanges): void {
    const panelInputConfigurationFormChange: SimpleChange | undefined = changes['panelInputConfigurationForm']
    if (panelInputConfigurationFormChange && this.panelInputConfigurationForm) {
      this.modifiedPanelInputConfigurationForms = this.panelFormService.getModifiedPanelInputConfigurationFormsInputConfigurationForm(this.parentForm, this.panelInputConfigurationForm)
    }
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

  public getCommandType(formGroup: FormGroup): PanelCommandType | undefined {
    return this.panelFormService.getPanelCommandType(formGroup)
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
      case PanelCommandType.T_BAR: {
        this.panelFormService.addTBarControlsToPanelInputConfigurationForm(this.panelInputConfigurationForm)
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
        this.panelFormService.clearModifiedInputConfigurations(this.parentForm, this.modifiedPanelInputConfigurationForms)
        this.modifiedPanelInputConfigurationForms = this.panelFormService.getModifiedPanelInputConfigurationFormsInputConfigurationForm(this.parentForm, this.panelInputConfigurationForm)
      },
      DialogColorScheme.LIGHT,
      DialogSeverity.DANGER
    )
  }

  public getActionIdFormControl(form: FormGroup): FormControl {
    return this.panelFormService.getActionIdFormControl(form)
  }

  public getActionArgumentsFormControl(form: FormGroup): FormControl {
    return this.panelFormService.getActionArgumentsFormControl(form)
  }

  public getMacroIdFormControl(form: FormGroup): FormControl {
    return this.panelFormService.getMacroIdFormControl(form)
  }

  public shouldShowTextField(): boolean {
    return this.getInputType() === PanelInputType.BUTTON_WITH_DISPLAY
  }

  public addModifierForm(panelCommandType: PanelCommandType): void {
    if (!this.panelInputConfigurationForm) {
      return
    }
    this.panelFormService.addModifierFormToFormGroup(this.parentForm, this.panelInputConfigurationForm, panelCommandType)
    this.modifiedPanelInputConfigurationForms = this.panelFormService.getModifiedPanelInputConfigurationFormsInputConfigurationForm(this.parentForm, this.panelInputConfigurationForm)
  }

  public getSelectedModifierOptionsForModifierFormGroup(form: FormGroup): string[] {
    return this.panelFormService.getModifierIdsFromModifiedGroup(form)
  }

  public updateIdFromModifiers(form: FormGroup, selectedModifierIds: string[]): void {
    if (!this.panelInputConfigurationForm) {
      return
    }
    this.panelFormService.updateModifierFormIdForInputConfiguration(form, selectedModifierIds, this.panelInputConfigurationForm)
  }

  public removeModifier(modifiedFormGroup: FormGroup): void {
    if (!this.panelInputConfigurationForm) {
      return
    }
    this.panelFormService.clearModifiedInputConfigurations(this.parentForm, [modifiedFormGroup])
    this.modifiedPanelInputConfigurationForms = this.panelFormService.getModifiedPanelInputConfigurationFormsInputConfigurationForm(this.parentForm, this.panelInputConfigurationForm)
  }

  public switchActionPanelCommandToMacroPanelCommand(formGroup: FormGroup): void {
    if (this.panelFormService.getPanelCommandType(formGroup) !== PanelCommandType.ACTION) {
      return
    }
    this.panelFormService.swapCommandGroupToMacro(formGroup)
  }

  public switchMacroPanelCommandToActionPanelCommand(formGroup: FormGroup): void {
    if (this.panelFormService.getPanelCommandType(formGroup) !== PanelCommandType.MACRO) {
      return
    }
    this.panelFormService.swapCommandGroupToAction(formGroup)
  }
}
