export function VoteBallots({
  rows,
}: {
  rows: readonly { voter: string; target: string }[];
}) {
  return (
    <div className="clue-list">
      <span className="eyebrow">Who voted for whom</span>
      {rows.map((row, index) => (
        <div className="player-row" key={`${index}-${row.voter}`}>
          <strong>{row.voter}</strong>
          <span className="muted clue-text">voted {row.target}</span>
        </div>
      ))}
    </div>
  );
}
