## 0.1.2

- The month wheel runs across years: scrolled (or arrowed) past December it goes on into January of the next year, and from January back into December of the year before, the year wheel following. Before, it held only the selected year's months, so with `firstDate` in December (an appointment from today) it had a single row. Home and End still go to the selected year's first and last month. The Flutter package does the same from 0.2.1.
- A wheel no longer takes its own moves for the user's: the scroll events of a move the picker asked for (a clamped day, the year following the month, the month wheel moving twelve rows with the year) aren't committed as a pick. Two quick changes in a row no longer undo the second when the wheel settles.

## 0.1.1

- README: screenshots of the date picker (English and Lao), the time picker and the desktop dialog.

## 0.1.0

- Initial release: the React port of the Flutter package wheel_date_picker_sheet 0.1.0 — day/month/year and hour/minute wheels in a bottom sheet (a dialog on wide screens), English and Lao labels, keyboard and screen-reader support.
