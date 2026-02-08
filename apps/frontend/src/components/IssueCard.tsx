import type { BoardIssue } from '../types';

type IssueCardProps = {
  issue: BoardIssue;
  onMove: (issueId: string, status: BoardIssue['status']) => void;
};

const nextStatusMap: Record<BoardIssue['status'], BoardIssue['status']> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo'
};

export function IssueCard({ issue, onMove }: IssueCardProps) {
  return (
    <article style={{ border: '1px solid #e5e7eb', borderRadius: 8, padding: 12, background: '#fff' }}>
      <strong>{issue.issue_key}</strong>
      <p style={{ margin: '8px 0' }}>{issue.title}</p>
      <small>
        {issue.issue_type} • {issue.priority}
      </small>
      <div style={{ marginTop: 10 }}>
        <button onClick={() => onMove(issue.id, nextStatusMap[issue.status])}>Move</button>
      </div>
    </article>
  );
}
