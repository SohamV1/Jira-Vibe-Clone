import type { BoardColumn as BoardColumnType, BoardIssue } from '../types';
import { IssueCard } from './IssueCard';

type BoardColumnProps = {
  column: BoardColumnType;
  onMove: (issueId: string, status: BoardIssue['status']) => void;
};

export function BoardColumn({ column, onMove }: BoardColumnProps) {
  return (
    <section style={{ background: '#f9fafb', borderRadius: 10, padding: 12, minHeight: 320 }}>
      <h3>
        {column.title} ({column.issues.length})
      </h3>
      <div style={{ display: 'grid', gap: 8 }}>
        {column.issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} onMove={onMove} />
        ))}
      </div>
    </section>
  );
}
