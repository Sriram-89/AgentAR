import {
  Award,
  BarChart3,
  Briefcase,
  CalendarClock,
  CheckSquare,
  FileText,
  FolderUp,
  LayoutDashboard,
  Radio,
  Send,
  Users,
  Video,
} from 'lucide-react';

export const NAV_BY_ROLE = {
  ceo: [
    { id: 'ceo_overview', label: 'Executive Overview', icon: BarChart3 },
    { id: 'ceo_directives', label: 'Orders & Directives', icon: Send },
    { id: 'ceo_planner', label: 'Adaptive Sprint Planner', icon: LayoutDashboard },
    { id: 'meeting_hub', label: 'Meeting Hub & MoM', icon: Video },
  ],
  lead: [
    { id: 'lead_radar', label: 'Team Performance', icon: Users },
    { id: 'lead_directives', label: 'Manager Directives', icon: FileText },
    { id: 'lead_milestones', label: 'Milestones & Uploads', icon: CheckSquare },
    { id: 'lead_schedule', label: 'Meet & Leave Approvals', icon: CalendarClock },
    { id: 'lead_rewards', label: 'Penalties & Rewards', icon: Award },
    { id: 'meeting_hub', label: 'Meeting Hub & MoM', icon: Video },
  ],
  employee: [
    { id: 'emp_dashboard', label: 'My Workspace', icon: Briefcase },
    { id: 'emp_upload', label: 'Upload Work', icon: FolderUp },
    { id: 'emp_sync', label: '2G Offline Sync', icon: Radio },
    { id: 'meeting_hub', label: 'Meeting Hub & MoM', icon: Video },
  ],
};

export const DEFAULT_SECTION_BY_ROLE = {
  ceo: 'ceo_overview',
  lead: 'lead_radar',
  employee: 'emp_dashboard',
};

export function getSectionLabel(role, sectionId) {
  const items = NAV_BY_ROLE[role] || NAV_BY_ROLE.ceo;
  return items.find((item) => item.id === sectionId)?.label || items[0]?.label || 'Workspace';
}
