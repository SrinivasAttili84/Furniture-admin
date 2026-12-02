import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button/Button'
import { Input } from '@/components/ui/input/Input'
import { Select, type SelectOption } from '@/components/ui/select/Select'
import { STRINGS } from '@/constants/strings'
import type { DashboardRangeKey, ResolvedDateRange } from '@/features/dashboard/types'
import styles from './DateRangeFilter.module.scss'

const PRESET_OPTIONS: readonly SelectOption[] = (
  Object.keys(STRINGS.dashboard.range.presets) as DashboardRangeKey[]
).map((key) => ({ value: key, label: STRINGS.dashboard.range.presets[key] }))

interface DateRangeFilterProps {
  range: ResolvedDateRange
  onPresetChange: (key: DashboardRangeKey) => void
  onCustomApply: (from: string, to: string) => void
}

// Drafts for the custom inputs reset when the applied range changes; the parent remounts this component on change.
export function DateRangeFilter({ range, onPresetChange, onCustomApply }: DateRangeFilterProps) {
  const [draftFrom, setDraftFrom] = useState(range.start)
  const [draftTo, setDraftTo] = useState(range.end)
  const isInvalid = draftFrom > draftTo

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isInvalid && draftFrom && draftTo) {
      onCustomApply(draftFrom, draftTo)
    }
  }

  return (
    <div className={styles.root}>
      <Select
        label={STRINGS.dashboard.range.label}
        options={PRESET_OPTIONS}
        value={range.key}
        onChange={(event) => onPresetChange(event.target.value as DashboardRangeKey)}
        wrapperClassName={styles.select}
      />

      {range.key === 'custom' && (
        <form className={styles.custom} onSubmit={handleSubmit} noValidate>
          <Input
            label={STRINGS.dashboard.range.from}
            type="date"
            value={draftFrom}
            onChange={(event) => setDraftFrom(event.target.value)}
            wrapperClassName={styles.dateInput}
          />
          <Input
            label={STRINGS.dashboard.range.to}
            type="date"
            value={draftTo}
            onChange={(event) => setDraftTo(event.target.value)}
            wrapperClassName={styles.dateInput}
          />
          <Button type="submit" variant="outline" disabled={isInvalid || !draftFrom || !draftTo}>
            {STRINGS.dashboard.range.apply}
          </Button>
          {isInvalid && <p className={styles.error}>{STRINGS.dashboard.range.invalid}</p>}
        </form>
      )}
    </div>
  )
}
