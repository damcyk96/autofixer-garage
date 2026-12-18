/** The three things a driver does most, reachable from anywhere on the Garage tab. */
export type QuickAction = 'odometer' | 'logService' | 'customItem';

export const QUICK_ACTIONS: { key: QuickAction; label: string }[] = [
  { key: 'odometer', label: 'Zaktualizuj przebieg' },
  { key: 'logService', label: 'Zapisz wykonany serwis' },
  { key: 'customItem', label: 'Dodaj własną czynność' },
];
