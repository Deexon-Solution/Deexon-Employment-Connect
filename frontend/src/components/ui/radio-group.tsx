"use client";

export function RadioGroup({ options, value, onChange }: { options: Array<{ value: string; label: string }>; value?: string; onChange?: (value: string) => void }) { return <div className="grid gap-3">{options.map((option) => <label key={option.value} className="flex items-center gap-3 text-sm"><input type="radio" name="radio-group" value={option.value} checked={value === option.value} onChange={() => onChange?.(option.value)} className="size-4 accent-accent" />{option.label}</label>)}</div>; }
