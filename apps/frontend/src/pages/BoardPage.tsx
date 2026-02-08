import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { BoardColumn } from '../components/BoardColumn';
import type { BoardIssue, BoardResponse, Project } from '../types';

const DEFAULT_PROJECT_ID = import.meta.env.VITE_PROJECT_ID ?? '';

export function BoardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState<string>(DEFAULT_PROJECT_ID);
  const [board, setBoard] = useState<BoardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<Project[]>('/api/projects').then(setProjects).catch(() => setError('Failed to load projects'));
  }, []);

  useEffect(() => {
    if (!projectId) {
      return;
    }

    api.get<BoardResponse>(`/api/projects/${projectId}/board`).then(setBoard).catch(() => setError('Failed to load board'));
  }, [projectId]);

  const moveIssue = async (issueId: string, status: BoardIssue['status']) => {
    await api.patch(`/api/issues/${issueId}/move`, { status });
    const updated = await api.get<BoardResponse>(`/api/projects/${projectId}/board`);
    setBoard(updated);
  };

  return (
    <main style={{ fontFamily: 'Inter, system-ui, sans-serif', margin: '0 auto', maxWidth: 1200, padding: 24 }}>
      <h1>Jira Vibe Board</h1>
      <p>Jira-like Scrum/Kanban board shell backed by your own API.</p>

      <label>
        Project
        <select value={projectId} onChange={(e) => setProjectId(e.target.value)} style={{ marginLeft: 10 }}>
          <option value="">Select a project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.key} - {project.name}
            </option>
          ))}
        </select>
      </label>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      {board && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginTop: 20 }}>
          {board.columns.map((column) => (
            <BoardColumn key={column.key} column={column} onMove={moveIssue} />
          ))}
        </div>
      )}
    </main>
  );
}
