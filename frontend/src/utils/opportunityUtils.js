import { 
  FolderGit2, 
  Users, 
  Sparkles, 
  Tag, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  MinusCircle 
} from 'lucide-react';

export function getTypeBadge(type) {
  switch (type) {
    case 'PROJECT':
      return { label: 'Project', className: 'badge-indigo', icon: FolderGit2 };
    case 'TEAM':
      return { label: 'Team Call', className: 'badge-success', icon: Users };
    case 'EVENT':
      return { label: 'Event', className: 'badge-warning', icon: Sparkles };
    case 'OTHER':
    default:
      return { label: 'Other', className: 'badge-neutral', icon: Tag };
  }
}

export function getApplicationStatusBadge(status) {
  switch (status) {
    case 'ACCEPTED':
      return { label: 'Accepted', className: 'badge-success', icon: CheckCircle2 };
    case 'REJECTED':
      return { label: 'Rejected', className: 'badge-danger', icon: XCircle };
    case 'WITHDRAWN':
      return { label: 'Withdrawn', className: 'badge-neutral', icon: MinusCircle };
    case 'PENDING':
    default:
      return { label: 'Pending Review', className: 'badge-warning', icon: Clock };
  }
}

export function formatDate(dateString) {
  if (!dateString) return null;
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return null;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return null;
  }
}

export function isDeadlinePassed(deadlineString) {
  if (!deadlineString) return false;
  try {
    return new Date(deadlineString).getTime() < Date.now();
  } catch {
    return false;
  }
}

export function getUserInitials(name) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}
