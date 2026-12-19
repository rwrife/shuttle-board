export interface Kid {
  id: string;
  name: string;
}

export interface CalEvent {
  /** Stable id: source uid plus occurrence start. */
  id: string;
  uid: string;
  kidId: string;
  title: string;
  /** UTC ms. For all-day events, local midnight of the start date in the feed's floating time. */
  start: number;
  end: number;
  allDay: boolean;
  location: string;
}
