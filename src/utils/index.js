export const createPageUrl = (name) => {
  if (name === 'PlanTrip') return '/plan'
  if (name === 'MyTrips') return '/trips'
  return '/'
}
