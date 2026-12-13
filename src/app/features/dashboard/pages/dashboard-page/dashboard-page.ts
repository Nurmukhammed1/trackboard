import { Component, inject } from '@angular/core';

import { BarChart } from '../../../../shared/ui/bar-chart/bar-chart';
import { DonutChart } from '../../../../shared/ui/donut-chart/donut-chart';
import { ErrorMessage } from '../../../../shared/ui/error-message/error-message';
import { LoadingSpinner } from '../../../../shared/ui/loading-spinner/loading-spinner';
import { StatCard } from '../../components/stat-card/stat-card';
import { UpcomingTasks } from '../../components/upcoming-tasks/upcoming-tasks';
import { DashboardStore } from '../../data-access/dashboard-store';

/** CONTAINER: the analytics dashboard. */
@Component({
  selector: 'app-dashboard-page',
  imports: [StatCard, UpcomingTasks, DonutChart, BarChart, LoadingSpinner, ErrorMessage],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage {
  protected readonly store = inject(DashboardStore);

  constructor() {
    // Always reload: the dashboard must reflect changes made in other features.
    this.store.load();
  }
}
