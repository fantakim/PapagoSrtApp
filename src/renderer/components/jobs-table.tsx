import type { FileJob } from '@/shared/types';
import { Button } from './ui/button';

function getStatusBarClass(status: FileJob['status']) {
  switch (status) {
    case 'success':
      return 'bg-teal-600';
    case 'failure':
      return 'bg-rose-600';
    case 'running':
      return 'bg-slate-500';
    default:
      return 'bg-slate-300';
  }
}

function getStatusLabel(status: FileJob['status']) {
  switch (status) {
    case 'success':
      return '완료';
    case 'failure':
      return '실패';
    case 'running':
      return '진행 중';
    default:
      return '대기 중';
  }
}

function getRowClass(status: FileJob['status']) {
  switch (status) {
    case 'running':
      return 'bg-slate-50';
    case 'failure':
      return 'bg-rose-50/70';
    default:
      return '';
  }
}

interface JobsTableProps {
  jobs: FileJob[];
  isRunning: boolean;
  canInteract: boolean;
  onRemoveJob: (id: string) => void;
}

export function JobsTable({ jobs, isRunning, canInteract, onRemoveJob }: JobsTableProps) {
  return (
    <div className="h-full overflow-auto">
      <table className="w-full border-collapse table-fixed text-left text-sm">
        <colgroup>
          <col className="w-[250px]" />
          <col />
          <col className="w-[120px]" />
        </colgroup>
        <thead className="sticky top-0 bg-background">
          <tr className="border-b border-slate-300 text-slate-500">
            <th className="px-4 py-3 font-medium">파일</th>
            <th className="px-4 py-3 font-medium">진행상태</th>
            <th className="px-4 py-3 font-medium text-right">작업</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className={`border-b border-slate-200 align-middle ${getRowClass(job.status)}`}>
              <td className="px-4 py-4 font-medium text-slate-800 truncate">{job.sourcePath.split(/[\\/]/).pop()}</td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all ${job.status === 'running' ? 'duration-300' : ''} ${getStatusBarClass(job.status)}`}
                      style={{ width: `${job.progress}%` }}
                    />
                  </div>
                  <div className="min-w-16 text-xs text-slate-500">{getStatusLabel(job.status)}{job.status === 'running' || job.status === 'success' ? ` ${job.progress}%` : ''}</div>
                </div>
                {job.error ? <div className="mt-2 text-xs text-red-600">{job.error}</div> : null}
              </td>
              <td className="px-4 py-4 text-right">
                <Button variant="outline" size="sm" onClick={() => onRemoveJob(job.id)} disabled={!canInteract || isRunning}>
                  제거
                </Button>
              </td>
            </tr>
          ))}
          {jobs.length === 0 ? (
            <tr>
              <td className="px-4 py-20 text-center text-slate-500" colSpan={3}>
                파일을 추가하거나 여기로 끌어다 놓으세요.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
