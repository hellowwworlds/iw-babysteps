"use client";

type PlacePopupFormProps = {
  label: string;
  note: string;
  onLabelChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
};

export function PlacePopupForm({
  label,
  note,
  onLabelChange,
  onNoteChange,
  onSave,
  onCancel,
}: PlacePopupFormProps) {
  return (
    <form
      className="flex w-[min(18rem,calc(100vw-2.5rem))] flex-col gap-3 p-1"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <div>
        <label htmlFor="place-label" className="mb-1 block text-xs font-medium text-stone-600">
          Place name
        </label>
        <input
          id="place-label"
          type="text"
          value={label}
          onChange={(event) => onLabelChange(event.target.value)}
          placeholder="e.g. Paris café"
          className="min-h-11 w-full rounded-lg border border-stone-200 bg-white px-3 text-base text-stone-900 outline-none ring-stone-400 focus:ring-2"
          autoComplete="off"
        />
      </div>
      <div>
        <label htmlFor="place-note" className="mb-1 block text-xs font-medium text-stone-600">
          Note (optional)
        </label>
        <textarea
          id="place-note"
          value={note}
          onChange={(event) => onNoteChange(event.target.value)}
          rows={2}
          placeholder="Story, film, or memory tied to this spot"
          className="w-full resize-y rounded-lg border border-stone-200 bg-white px-3 py-2 text-base text-stone-900 outline-none ring-stone-400 focus:ring-2"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-11 flex-1 rounded-lg border border-stone-200 bg-white px-3 text-sm font-medium text-stone-700 active:bg-stone-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="min-h-11 flex-1 rounded-lg bg-stone-900 px-3 text-sm font-medium text-stone-50 active:bg-stone-800"
        >
          Save pin
        </button>
      </div>
    </form>
  );
}
