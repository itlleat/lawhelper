import { useEffect, useId, useState } from 'react'
import { suggestLocations } from './services/geocode.js'

export default function LocationInput({ label, placeholder, onSelect }) {
  const id = useId()
  const [text, setText] = useState('')
  const [options, setOptions] = useState([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return undefined
    const controller = new AbortController()
    const timer = setTimeout(() => {
      suggestLocations(text, controller.signal)
        .then(setOptions)
        .catch(() => {})
    }, 500) // respect Nominatim's usage policy
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [text, open])

  const choose = (o) => {
    setText(o.label)
    setOpen(false)
    setOptions([])
    onSelect(o)
  }

  return (
    <div className="field location">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        value={text}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={open && options.length > 0}
        aria-controls={`${id}-list`}
        onChange={(e) => {
          setText(e.target.value)
          setOpen(true)
          onSelect(null)
        }}
      />
      {open && options.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="suggestions">
          {options.map((o) => (
            <li
              key={o.id}
              role="option"
              aria-selected="false"
              tabIndex={0}
              onClick={() => choose(o)}
              onKeyDown={(e) => e.key === 'Enter' && choose(o)}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
