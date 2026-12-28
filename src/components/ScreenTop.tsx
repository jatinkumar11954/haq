type Props = { deleteLabel: string; onDelete: () => void; backLabel?: string; onBack?: () => void };

/** "Delete now" is on every screen that holds claim data. */
export function ScreenTop({ deleteLabel, onDelete, backLabel, onBack }: Props) {
  return (
    <header className="top">
      {onBack ? (
        <button type="button" className="small" onClick={onBack}>{backLabel}</button>
      ) : (
        <p className="brand" translate="no">Haq</p>
      )}
      <div className="top-right">
        <button type="button" className="small delete-btn" onClick={onDelete}>{deleteLabel}</button>
      </div>
    </header>
  );
}
