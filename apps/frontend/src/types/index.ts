export type BoardIssue = {
  id: string;
  issue_key: string;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'lowest' | 'low' | 'medium' | 'high' | 'highest';
  issue_type: 'epic' | 'story' | 'task' | 'bug' | 'subtask';
};

export type BoardColumn = {
  key: 'todo' | 'in_progress' | 'done';
  title: string;
  issues: BoardIssue[];
};

export type BoardResponse = {
  columns: BoardColumn[];
};

export type Project = {
  id: string;
  key: string;
  name: string;
  description: string | null;
};
