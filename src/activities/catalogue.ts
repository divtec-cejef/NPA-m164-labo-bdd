export const courses = [
  {
    id: '1',
    title: 'Derrière une application',
    activities: [
      { id: '1.1', title: 'Derrière une application', icon: 'mdi-application-outline' },
    ],
  },
  {
    id: '2',
    title: 'Structure et données',
    activities: [
      { id: '2.1', title: 'Du formulaire aux enregistrements', icon: 'mdi-form-select' },
      { id: '2.2', title: 'Structure ou données ?', icon: 'mdi-table-cog' },
    ],
  },
  {
    id: '3',
    title: 'Relations et modélisation',
    activities: [
      { id: '3.1', title: 'Découvrir la redondance', icon: 'mdi-table-multiple' },
      { id: '3.2', title: 'Séparer et relier les données', icon: 'mdi-link-variant' },
      { id: '3.3', title: 'Transformer un MCD en MLD', icon: 'mdi-sitemap-outline' },
      { id: '3.4', title: 'Découvrir les tables associatives', icon: 'mdi-table-merge-cells' },
    ],
  },
  {
    id: '4',
    title: 'Types et contraintes',
    activities: [
      { id: '4.1', title: 'Attribuer les types de données', icon: 'mdi-format-list-text' },
      { id: '4.2', title: 'Attribuer les contraintes', icon: 'mdi-shield-check-outline' },
    ],
  },
] as const

export type Course = typeof courses[number]
export type Activity = Course['activities'][number]

export const activities: readonly Activity[] = courses.flatMap(course => [...course.activities])

export function isInteractiveActivity (id: Activity['id']) {
  return id === '4.1' || id === '4.2'
}

export function findCourse (id: unknown) {
  return courses.find(course => course.id === id)
}

export function findActivity (course: Course, id: unknown) {
  return course.activities.find(activity => activity.id === id)
}
