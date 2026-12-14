// Local Constants
import { DATE_FORMAT_OPTIONS, TIME_FORMAT_OPTIONS, TIMELINE_TEXT } from '../constants';

// Created once: constructing Intl formatters is comparatively expensive (autoplay can run at 10 fps).
const timeFormatter = new Intl.DateTimeFormat(undefined, TIME_FORMAT_OPTIONS);
const dateFormatter = new Intl.DateTimeFormat(undefined, DATE_FORMAT_OPTIONS);

const formatWith = (formatter: Intl.DateTimeFormat, isoTimestamp: string | undefined): string =>
  isoTimestamp ? formatter.format(new Date(isoTimestamp)) : TIMELINE_TEXT.PLACEHOLDER;

export const formatTime = (isoTimestamp: string | undefined): string =>
  formatWith(timeFormatter, isoTimestamp);

export const formatDate = (isoTimestamp: string | undefined): string =>
  formatWith(dateFormatter, isoTimestamp);
