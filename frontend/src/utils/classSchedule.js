export const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

export const WEEKDAY_LONG = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export function formatEventLongDate(d) {
    return `${WEEKDAY_LONG[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')} ${MONTH_NAMES[d.getMonth()]}`;
}

export function formatScheduleHeaderFromDate(d) {
    const day = d.getDate();
    const month = MONTH_NAMES[d.getMonth()];
    const year = d.getFullYear();
    return `${String(day).padStart(2, '0')} ${month}, ${year}`;
}

function parseDayTokenToJsDay(token) {
    const t = String(token).toLowerCase();
    if (t.startsWith('sun')) return 0;
    if (t.startsWith('mon')) return 1;
    if (t.startsWith('tue')) return 2;
    if (t.startsWith('wed')) return 3;
    if (t.startsWith('thu')) return 4;
    if (t.startsWith('fri')) return 5;
    if (t.startsWith('sat')) return 6;
    return null;
}

/** Parse strings like "Monday 18:50", "Mon 10:00 AM", "Tuesday 09:00 - 10:30" */
export function parseTuitionSchedule(schedule) {
    if (!schedule || typeof schedule !== 'string') return null;
    const s = schedule.trim();
    const dayMatch = s.match(/(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sun|Mon|Tue|Wed|Thu|Fri|Sat)\b/i);
    if (!dayMatch) return null;
    const dayOfWeek = parseDayTokenToJsDay(dayMatch[1]);
    if (dayOfWeek === null) return null;
    const afterDay = s.slice(s.indexOf(dayMatch[0]) + dayMatch[0].length).trim();
    const times = [...afterDay.matchAll(/(\d{1,2}):(\d{2})(?:\s*(AM|PM))?/gi)];
    if (times.length === 0) return null;
    const to24 = (hh, mm, ap) => {
        let h = parseInt(hh, 10);
        const m = parseInt(mm, 10);
        if (ap) {
            const x = ap.toUpperCase();
            if (x === 'PM' && h !== 12) h += 12;
            if (x === 'AM' && h === 12) h = 0;
        }
        return { h, m };
    };
    const t0 = times[0];
    let { h: h1, m: m1 } = to24(t0[1], t0[2], t0[3]);
    let h2;
    let m2;
    if (times.length >= 2) {
        const t1 = times[1];
        ({ h: h2, m: m2 } = to24(t1[1], t1[2], t1[3]));
    } else {
        const endMin = h1 * 60 + m1 + 90;
        h2 = Math.floor(endMin / 60) % 24;
        m2 = endMin % 60;
    }
    const pad = (n) => String(n).padStart(2, '0');
    return {
        dayOfWeek,
        timeStart: `${pad(h1)}:${pad(m1)}`,
        timeEnd: `${pad(h2)}:${pad(m2)}`,
    };
}

export function minutesNow(d) {
    return d.getHours() * 60 + d.getMinutes();
}

export function timeStrToMinutes(t) {
    const [h, m] = t.split(':').map((x) => parseInt(x, 10));
    return h * 60 + m;
}

function defaultDemoTimelineEvents(dateLabel) {
    return [
        {
            id: 'demo-1',
            title: "UI Designer's Roadmap to Career Success",
            type: 'Webinar',
            timeStart: '08:30',
            timeEnd: '10:00',
            date: dateLabel,
            attendees: 2437,
            registered: true,
            color: 'bg-yellow-100 text-yellow-700',
            borderColor: 'border-yellow-200',
            isCurrent: false,
        },
        {
            id: 'demo-2',
            title: 'Figma Basics for beginner',
            type: 'Workshop',
            timeStart: '11:15',
            timeEnd: '12:30',
            date: dateLabel,
            attendees: 1200,
            registered: true,
            color: 'bg-orange-100 text-orange-700',
            borderColor: 'border-orange-200',
            isCurrent: false,
        },
        {
            id: 'demo-3',
            title: 'Design Add with New Students',
            type: 'Webinar',
            timeStart: '14:15',
            timeEnd: '15:30',
            date: dateLabel,
            attendees: 500,
            registered: true,
            color: 'bg-yellow-100 text-yellow-700',
            borderColor: 'border-yellow-200',
            isCurrent: false,
        },
    ];
}

/**
 * @param {object} opts
 * @param {Array} opts.classes - API tuition classes
 * @param {Date} opts.todayDate - calendar day (use start-of-day)
 * @param {Date} [opts.now]
 * @param {number|null} opts.filterTeacherId - if set, only that teacher's classes
 * @param {boolean} [opts.includeDemoFallback]
 */
export function buildTimelineScheduleItems({
    classes,
    todayDate,
    now = new Date(),
    filterTeacherId = null,
    includeDemoFallback = true,
}) {
    const dateLabel = formatEventLongDate(todayDate);
    const dow = todayDate.getDay();
    const fromApi = [];

    for (const cls of classes) {
        const sched = cls.schedule || cls.timeSlot || '';
        const parsed = parseTuitionSchedule(sched);
        if (!parsed || parsed.dayOfWeek !== dow) continue;
        const tid = cls.teacher?.id != null ? Number(cls.teacher.id) : null;
        if (filterTeacherId != null && tid != null && tid !== filterTeacherId) continue;

        const startMin = timeStrToMinutes(parsed.timeStart);
        const endMin = timeStrToMinutes(parsed.timeEnd);
        const curMin = minutesNow(now);
        const isCurrent = curMin >= startMin && curMin <= endMin;

        fromApi.push({
            id: `class-${cls.id}`,
            title: cls.className || cls.name || 'Class',
            type: isCurrent ? 'Current class' : 'Class',
            timeStart: parsed.timeStart,
            timeEnd: parsed.timeEnd,
            date: dateLabel,
            attendees: cls.enrolled ?? cls.capacity ?? '—',
            registered: true,
            color: isCurrent ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-700',
            borderColor: isCurrent ? 'border-emerald-400' : 'border-indigo-200',
            isCurrent,
            subtitle: cls.subject || null,
        });
    }

    if (!includeDemoFallback) {
        return fromApi.sort((a, b) => a.timeStart.localeCompare(b.timeStart));
    }

    const demos = defaultDemoTimelineEvents(dateLabel);
    const usedHours = new Set(fromApi.map((e) => parseInt(e.timeStart.split(':')[0], 10)));
    const demoFiltered = demos.filter((e) => !usedHours.has(parseInt(e.timeStart.split(':')[0], 10)));

    return [...fromApi, ...demoFiltered].sort((a, b) => a.timeStart.localeCompare(b.timeStart));
}

/** Backend TimetableSlot.dayOfWeek: 1=Monday … 7=Sunday */
export function backendDayToJsDay(backendDow) {
    if (backendDow == null) return null;
    return backendDow === 7 ? 0 : backendDow;
}

function localTimeToHHMM(t) {
    if (t == null) return '09:00';
    const s = String(t);
    return s.length >= 5 ? s.slice(0, 5) : s;
}

/**
 * @param {Array} timetableSlots - from GET /scheduling/slots/teacher/:id
 */
export function timetableSlotsToTimelineEvents(timetableSlots, todayDate, now = new Date()) {
    const jsDow = todayDate.getDay();
    const dateLabel = formatEventLongDate(todayDate);
    const events = [];

    for (const slot of timetableSlots || []) {
        if (slot.dayOfWeek == null) continue;
        if (backendDayToJsDay(slot.dayOfWeek) !== jsDow) continue;

        const tc = slot.tuitionClass || {};
        const timeStart = localTimeToHHMM(slot.startTime);
        const timeEnd = localTimeToHHMM(slot.endTime);
        const startMin = timeStrToMinutes(timeStart);
        const endMin = timeStrToMinutes(timeEnd);
        const curMin = minutesNow(now);
        const isCurrent = curMin >= startMin && curMin <= endMin;

        const roomLabel = slot.room
            ? String(slot.room).toLowerCase().includes('room')
                ? slot.room
                : `Room ${slot.room}`
            : null;
        const parts = [tc.subject, roomLabel].filter(Boolean);
        events.push({
            id: `slot-${slot.id}`,
            title: tc.className || tc.name || 'Timetable slot',
            type: isCurrent ? 'Active slot' : 'Timetable slot',
            timeStart,
            timeEnd,
            date: dateLabel,
            attendees: tc.capacity ?? '—',
            registered: true,
            color: isCurrent ? 'bg-sky-100 text-sky-800' : 'bg-violet-100 text-violet-700',
            borderColor: isCurrent ? 'border-sky-500' : 'border-violet-300',
            isCurrent,
            subtitle: parts.length ? parts.join(' · ') : null,
            source: 'timetable',
        });
    }

    return events.sort((a, b) => a.timeStart.localeCompare(b.timeStart));
}

/**
 * Timetable slots for today take priority; drop duplicate class schedule & demos in the same start hour.
 */
export function mergeTeacherTimelineWithSlots({
    timetableSlots,
    tuitionClasses,
    todayDate,
    now = new Date(),
    teacherEntityId,
}) {
    const jsDow = todayDate.getDay();
    const slotEvents = timetableSlotsToTimelineEvents(timetableSlots, todayDate, now);

    const slottedClassIds = new Set(
        (timetableSlots || [])
            .filter((s) => s.dayOfWeek != null && backendDayToJsDay(s.dayOfWeek) === jsDow)
            .map((s) => s.tuitionClass?.id)
            .filter((id) => id != null)
    );

    const classesSansSlot = (tuitionClasses || []).filter((c) => c.id == null || !slottedClassIds.has(c.id));

    const rest = buildTimelineScheduleItems({
        classes: classesSansSlot,
        todayDate,
        now,
        filterTeacherId: teacherEntityId,
        includeDemoFallback: false,
    });

    const usedHours = new Set(slotEvents.map((e) => parseInt(e.timeStart.split(':')[0], 10)));
    const restFiltered = rest.filter((e) => !usedHours.has(parseInt(e.timeStart.split(':')[0], 10)));

    return [...slotEvents, ...restFiltered].sort((a, b) => a.timeStart.localeCompare(b.timeStart));
}
