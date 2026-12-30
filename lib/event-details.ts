function eventValue(environmentValue: string | undefined, placeholder: string) {
  return environmentValue?.trim() || placeholder;
}

export const eventDetails = {
  momName: eventValue(process.env.MOM_NAME, "Mom"),
  dadName: eventValue(process.env.DAD_NAME, "Dad"),
  date: eventValue(process.env.EVENT_DATE, "[Add celebration date]"),
  day: eventValue(process.env.EVENT_DAY, "[Add day of the week]"),
  time: eventValue(process.env.EVENT_TIME, "[Add start time]"),
  endTime: eventValue(process.env.EVENT_END_TIME, "[Add end time, if known]"),
  venue: eventValue(process.env.EVENT_VENUE, "[Add venue name]"),
  address: eventValue(process.env.EVENT_ADDRESS, "[Add street address]"),
  dressCode: eventValue(process.env.EVENT_DRESS_CODE, "[Add dress code]"),
  rsvpDeadline: eventValue(process.env.EVENT_RSVP_DEADLINE, "[Add RSVP deadline]"),
};

export function emailEventValue(value: string) {
  return value.startsWith("[") ? "To be announced" : value;
}
