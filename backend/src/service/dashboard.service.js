import { getDashboardEventStatsAndLists } from '../repositories/event.repo.js';
import {
  countRegistrationsByOrganization,
  findRecentRegistrationsByOrganization,
} from '../repositories/registration.repo.js';

export async function getOrganizationDashboardService(organizationId) {
  const [
    { totalEvents, activeEvents, upcomingEvents, pastEvents },
    totalRegistrations,
    recentRegistrations,
  ] = await Promise.all([
    getDashboardEventStatsAndLists(organizationId),
    countRegistrationsByOrganization(organizationId),
    findRecentRegistrationsByOrganization(organizationId, 5),
  ]);

  return {
    stats: {
      totalEvents,
      activeEvents,
      totalRegistrations,
    },
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  };
}
