import { useCallback, useMemo } from 'react'
import { isFigureDefinition, isRecord, validateDocumentParameters } from '@lincyaw/kernel'
import type { Definition, DocumentParameterValidation, JsonObject, JsonSchema, JsonValue } from '@lincyaw/kernel'
import type { Locale } from '../messages.ts'
import { COMPONENT_PROPERTY_MESSAGES } from '../component-property-messages.ts'
import { PmSchemaForm, schemaFormPropertyNames } from '../schema-form/PmSchemaForm.tsx'
import { FIGURE_MESSAGES } from './figure-messages.ts'

/** A component and its current state constrain one parameter object, including across drafts. */
export function ComponentParameterFields({ definition, stateSchema, value, locale, readOnly, disabled, onChange, onValidationChange, onComposition }: {
  definition: Definition, stateSchema?: JsonSchema, value: JsonObject, locale: Locale, readOnly?: boolean, disabled?: boolean,
  onChange(value: JsonObject): void, onComposition(composing: boolean): void, onValidationChange(validation: DocumentParameterValidation): void
}) {
  const t = COMPONENT_PROPERTY_MESSAGES[locale]
  const figure = isFigureDefinition(definition)
  const schema = useMemo(() => {
    const original = definition.parameterSchema
    if (!figure || typeof original === 'boolean' || !isRecord(original.properties) || !isRecord(original.properties.title)) return original
    return { ...original, properties: { ...original.properties, title: { title: FIGURE_MESSAGES[locale].title, ...original.properties.title } } }
  }, [definition, figure, locale])
  const names = useMemo(() => stateSchema !== undefined ? schemaFormPropertyNames(schema, value) : undefined, [schema, value, stateSchema])
  const validateState = useCallback((input: JsonValue) => validateDocumentParameters(stateSchema!, input), [stateSchema])
  const shared = { value, locale, label: t.properties, readOnly, disabled, onComposition,
    onChange: (input: JsonValue) => { if (isRecord(input)) onChange(input as JsonObject) } }
  return <>
    <PmSchemaForm {...shared} schema={schema} hideProperties={figure ? ['name'] : undefined} empty={stateSchema !== undefined ? null : t.empty}
      accessorSchemas={stateSchema !== undefined ? [stateSchema] : undefined}
      extraValidation={stateSchema !== undefined ? validateState : undefined} onValidationChange={onValidationChange} />
    {stateSchema !== undefined && <PmSchemaForm {...shared} schema={stateSchema} empty={null} accessorSchemas={[schema]}
      hideProperties={names?.available ? names.names : undefined} />}
  </>
}
