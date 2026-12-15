package de.ochtrup.tagesblatt;

import android.Manifest;
import android.app.Activity;
import android.content.ContentUris;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.provider.CalendarContract;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Liest heutige Termine und Geburtstage der nächsten zwei Wochen aus dem Handykalender (nur lesend). */
final class PhoneCalendar {
    static final int REQUEST = 41;
    private final Activity activity;

    PhoneCalendar(Activity activity) {
        this.activity = activity;
    }

    boolean granted() {
        return activity.checkSelfPermission(Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED;
    }

    void ask() {
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                activity.requestPermissions(new String[]{Manifest.permission.READ_CALENDAR}, REQUEST);
            }
        });
    }

    String json() throws JSONException {
        JSONObject result = new JSONObject();
        result.put("granted", granted());
        JSONArray today = new JSONArray();
        JSONArray birthdays = new JSONArray();
        if (granted()) {
            TimeZone zone = TimeZone.getTimeZone("Europe/Berlin");
            Calendar start = Calendar.getInstance(zone);
            start.set(Calendar.HOUR_OF_DAY, 0);
            start.set(Calendar.MINUTE, 0);
            start.set(Calendar.SECOND, 0);
            start.set(Calendar.MILLISECOND, 0);
            long dayStart = start.getTimeInMillis();
            long dayEnd = dayStart + 24L * 3600 * 1000;
            long rangeEnd = dayStart + 15L * 24 * 3600 * 1000;
            Uri.Builder uri = CalendarContract.Instances.CONTENT_URI.buildUpon();
            ContentUris.appendId(uri, dayStart - 24L * 3600 * 1000);
            ContentUris.appendId(uri, rangeEnd);
            String[] columns = {CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN,
                    CalendarContract.Instances.END, CalendarContract.Instances.ALL_DAY,
                    CalendarContract.Instances.EVENT_LOCATION, CalendarContract.Instances.CALENDAR_DISPLAY_NAME};
            SimpleDateFormat utcDay = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
            utcDay.setTimeZone(TimeZone.getTimeZone("UTC"));
            SimpleDateFormat localDay = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
            localDay.setTimeZone(zone);
            SimpleDateFormat time = new SimpleDateFormat("HH:mm", Locale.ROOT);
            time.setTimeZone(zone);
            String todayKey = localDay.format(new Date(dayStart));
            try (Cursor cursor = activity.getContentResolver().query(uri.build(), columns, null, null,
                    CalendarContract.Instances.BEGIN + " ASC")) {
                while (cursor != null && cursor.moveToNext()) {
                    String title = cursor.getString(0);
                    if (title == null || title.trim().isEmpty()) continue;
                    long begin = cursor.getLong(1);
                    long end = cursor.getLong(2);
                    boolean allDay = cursor.getInt(3) == 1;
                    String day = allDay ? utcDay.format(new Date(begin)) : localDay.format(new Date(begin));
                    if (day.compareTo(todayKey) < 0) continue;
                    String calendarName = cursor.getString(5);
                    boolean birthday = title.toLowerCase(Locale.GERMAN).matches(".*(geburtstag|birthday).*")
                            || (calendarName != null && calendarName.toLowerCase(Locale.GERMAN).matches(".*(geburtstag|birthday).*"));
                    if (birthday) {
                        birthdays.put(new JSONObject().put("title", title).put("date", day));
                    } else if (day.equals(todayKey) || (!allDay && begin < dayEnd && end > dayStart)) {
                        JSONObject item = new JSONObject().put("title", title).put("allDay", allDay);
                        if (!allDay) item.put("start", time.format(new Date(begin))).put("end", time.format(new Date(end)));
                        String place = cursor.getString(4);
                        if (place != null && !place.trim().isEmpty()) item.put("place", place.trim());
                        today.put(item);
                    }
                }
            } catch (SecurityException ignored) {
                result.put("granted", false);
            }
        }
        result.put("today", today);
        result.put("birthdays", birthdays);
        return result.toString();
    }
}
