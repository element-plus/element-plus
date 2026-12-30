import type { TableColumnProps } from '../src/table-column/defaults'

declare const stringValue: string

export const alignFromString: TableColumnProps['align'] = stringValue
export const alignFromCustomString: TableColumnProps['align'] = 'justify'
export const alignFromKnownValue: TableColumnProps['align'] = 'center'

// @ts-expect-error number is not assignable to the align prop
export const alignFromNumber: TableColumnProps['align'] = 123
