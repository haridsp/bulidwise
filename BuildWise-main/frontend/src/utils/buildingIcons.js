import {
  Building,
  Building2,
  Factory,
  GraduationCap,
  Hospital,
  Home,
  Layers,
} from 'lucide-react';

export const BUILDING_TYPE_META = {
  'Residential Building': {
    Icon: Home,
    badgeClass: 'bg-teal-500/15 text-teal-600 dark:text-teal-300 ring-1 ring-teal-500/25',
  },
  'Residential Tower': {
    Icon: Building2,
    badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-sky-500/25',
  },
  'Commercial Complex': {
    Icon: Building,
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-1 ring-amber-500/25',
  },
  'Industrial Warehouse': {
    Icon: Factory,
    badgeClass: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 ring-1 ring-slate-500/25',
  },
  'Educational Campus': {
    Icon: GraduationCap,
    badgeClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 ring-1 ring-indigo-500/25',
  },
  'Healthcare Facility': {
    Icon: Hospital,
    badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 ring-1 ring-rose-500/25',
  },
  'Mixed-Use Development': {
    Icon: Layers,
    badgeClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 ring-1 ring-violet-500/25',
  },
};

export function getBuildingMeta(buildingType) {
  return (
    BUILDING_TYPE_META[buildingType] || {
      Icon: Building2,
      badgeClass: 'bg-teal-500/15 text-teal-600 dark:text-teal-300 ring-1 ring-teal-500/25',
    }
  );
}
