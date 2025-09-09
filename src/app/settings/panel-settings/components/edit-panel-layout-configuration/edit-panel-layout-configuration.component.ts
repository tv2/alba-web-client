import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core'
import { PanelLayoutConfiguration } from '../../models/panel-layout-configuration'
import { FormGroup, ReactiveFormsModule } from '@angular/forms'
import { PanelType, SkaarhojModel } from '../../models/panel-enums'
import { PanelInputConfiguration } from '../../models/panel-input-configuration'
import { PanelFormService } from '../../services/panel-form.service'
import { PanelInputModifierStateService } from '../../services/panel-input-modifier-state.service'
import { SelectOption } from '../../../../shared/models/select-option'
import { RowComponent } from '../../../../shared/components/row/row.component';
import { TextInputComponent } from '../../../../shared/components/text-input/text-input.component';
import { SpacerComponent } from '../../../../shared/components/spacer/spacer.component';
import { MultiSelectComponent } from '../../../../shared/components/multi-select/multi-select.component';
import { NgSwitch, NgSwitchCase } from '@angular/common';
import { SkaarhojMk48PanelComponent } from '../visual-panel-implementations/skaarhoj-mk48-panel/skaarhoj-mk48-panel.component';
import { SkaarhojMkt1aPanelComponent } from '../visual-panel-implementations/skaarhoj-mkt1a-panel/skaarhoj-mkt1a-panel.component';
import { ButtonGroupComponent } from '../../../../shared/components/button-group/button-group.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { PanelInputConfigurationSectionComponent } from '../panel-input-configuration-section/panel-input-configuration-section.component';

@Component({
    selector: 'alba-edit-panel-layout-configuration',
    templateUrl: './edit-panel-layout-configuration.component.html',
    styleUrls: ['./edit-panel-layout-configuration.component.scss'],
    standalone: true,
    imports: [
        ReactiveFormsModule,
        RowComponent,
        TextInputComponent,
        SpacerComponent,
        MultiSelectComponent,
        NgSwitch,
        NgSwitchCase,
        SkaarhojMk48PanelComponent,
        SkaarhojMkt1aPanelComponent,
        ButtonGroupComponent,
        ButtonComponent,
        PanelInputConfigurationSectionComponent,
    ],
})
export class EditPanelLayoutConfigurationComponent implements OnInit {
  protected readonly PanelType = PanelType
  protected readonly SkaarhojModel = SkaarhojModel

  @Input()
  public panelLayoutConfiguration: PanelLayoutConfiguration

  @Output()
  public onSave: EventEmitter<PanelLayoutConfiguration> = new EventEmitter()
  @Output()
  public onCancel: EventEmitter<void> = new EventEmitter()

  public saveButtonTooltip?: string

  public form: FormGroup
  public selectedPanelInputFormGroup: FormGroup | undefined

  public modifierOptions: SelectOption<string>[] = []
  public selectedModifierIds: string[] = []

  constructor(
    private readonly panelFormService: PanelFormService,
    private readonly modifierStateService: PanelInputModifierStateService
  ) {}

  public ngOnInit(): void {
    this.form = this.panelFormService.buildPanelLayoutConfigurationForm(this.panelLayoutConfiguration)
    this.form.valueChanges.subscribe(() => this.updateSaveButtonTooltip())
    this.updateSaveButtonTooltip()
    this.updateModifierOptions()
  }

  private updateSaveButtonTooltip(): void {
    const errorMessages: string[] = this.panelFormService.getErrorMessagesForPanelLayoutConfigurationForm(this.form)
    if (errorMessages.length > 0) {
      this.saveButtonTooltip = $localize`common.form-required-field.button-tooltip` + ` ${errorMessages.join(', ')}`
    } else {
      this.saveButtonTooltip = undefined
    }
  }

  private updateModifierOptions(): void {
    this.modifierStateService.subscribeToPanelInputModifiers(modifiers => {
      this.modifierOptions = modifiers.map(modifier => {
        return {
          value: modifier.id,
          name: modifier.name,
        }
      })
    })
  }

  public save(): void {
    this.onSave.emit(this.panelFormService.getPanelLayoutConfigurationFromPanelLayoutConfigurationForm(this.form))
  }

  public cancel(): void {
    this.onCancel.emit()
  }

  public getPanelInputConfigurations(): PanelInputConfiguration[] {
    return this.panelFormService.getPanelInputConfigurations(this.form)
  }

  public updateSelectedPanelInputConfigurationForm(panelInputConfiguration: PanelInputConfiguration): void {
    const panelInputConfigurationForm: FormGroup | undefined = this.panelFormService.getPanelInputConfigurationForm(this.form, panelInputConfiguration)
    this.selectedPanelInputFormGroup = panelInputConfigurationForm ?? this.panelFormService.createNewPanelInputConfigurationFormGroup(this.form, panelInputConfiguration)
  }

  public updateSelectedModifierIds(selectedModifierIds: string[]): void {
    this.selectedModifierIds = selectedModifierIds
  }
}
