import { useId } from 'react'
import { Search } from 'lucide-react'
import { STRINGS } from '@/constants/strings'
import { cn } from '@/lib/cn'
import { useGlobalSearchViewModel } from '@/components/layout/useGlobalSearchViewModel'
import styles from './GlobalSearch.module.scss'

export function GlobalSearch() {
  const vm = useGlobalSearchViewModel()
  const listId = useId()
  const showList = vm.isOpen && vm.query.trim().length > 0
  const activeOptionId = showList && vm.results[vm.activeIndex] ? `${listId}-${vm.activeIndex}` : undefined

  return (
    <div ref={vm.containerRef} className={styles.root} role="search">
      <div className={styles.inputWrap}>
        <Search size={18} aria-hidden="true" className={styles.icon} />
        <input
          ref={vm.inputRef}
          type="search"
          role="combobox"
          className={styles.input}
          aria-label={STRINGS.layout.searchLabel}
          placeholder={STRINGS.layout.searchPlaceholder}
          autoComplete="off"
          value={vm.query}
          onChange={(event) => vm.setQuery(event.target.value)}
          onFocus={vm.open}
          onKeyDown={vm.onKeyDown}
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
        />
        <kbd className={styles.shortcut} aria-hidden="true">
          {vm.shortcutLabel}
        </kbd>
      </div>

      {showList && (
        <ul id={listId} role="listbox" aria-label={STRINGS.layout.searchLabel} className={styles.results}>
          {vm.results.length === 0 ? (
            <li role="presentation" className={styles.empty}>
              {STRINGS.layout.searchNoResults}
            </li>
          ) : (
            vm.results.map((item, index) => {
              const Icon = item.icon
              const isActive = index === vm.activeIndex
              return (
                <li
                  key={item.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isActive}
                  className={cn(styles.option, isActive && styles.optionActive)}
                  onMouseEnter={() => vm.setActiveIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault()
                    vm.select(item)
                  }}
                >
                  <Icon size={16} aria-hidden="true" className={styles.optionIcon} />
                  {item.label}
                </li>
              )
            })
          )}
        </ul>
      )}
    </div>
  )
}
