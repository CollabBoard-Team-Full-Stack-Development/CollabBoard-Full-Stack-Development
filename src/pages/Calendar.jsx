import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Bell,
  CheckSquare,
  Calendar as CalendarIcon,
  X
} from 'lucide-react';

import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

import Button from '../components/layout/Button';
import NewTaskModal from '../components/modals/NewTaskModal';
import NewReminderModal from '../components/modals/NewReminderModal';


const WEEK_DAYS = [
  'Sun',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat'
];


const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};


const formatDisplayDate = (dateString) => {
  if (!dateString) return '';

  const date = new Date(`${dateString}T00:00:00`);

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
};


export const Calendar = () => {
  const {
    allTasks,
    reminders,
    setIsNewTaskModalOpen
  } = useApp();

  const {
    currentUser,
    isEmployee
  } = useAuth();


  // ---------------------------------------------------------
  // CURRENT MONTH
  // ---------------------------------------------------------

  const [currentDate, setCurrentDate] = useState(new Date());


  // ---------------------------------------------------------
  // SELECTED DATE
  // ---------------------------------------------------------

  const [selectedDate, setSelectedDate] = useState(null);


  // ---------------------------------------------------------
  // REMINDER MODAL
  // ---------------------------------------------------------

  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);


  // ---------------------------------------------------------
  // MONTH INFORMATION
  // ---------------------------------------------------------

  const monthName = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });


  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();


  // ---------------------------------------------------------
  // CREATE CALENDAR DAYS
  // ---------------------------------------------------------

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const firstDayOfWeek = firstDay.getDay();
    const totalDays = lastDay.getDate();

    const days = [];


    // Previous month's empty cells
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(null);
    }


    // Current month's days
    for (let day = 1; day <= totalDays; day++) {
      days.push(new Date(year, month, day));
    }


    // Fill final row
    while (days.length % 7 !== 0) {
      days.push(null);
    }


    return days;
  }, [year, month]);


  // ---------------------------------------------------------
  // PREVIOUS MONTH
  // ---------------------------------------------------------

  const goToPreviousMonth = () => {
    setCurrentDate(
      new Date(year, month - 1, 1)
    );
  };


  // ---------------------------------------------------------
  // NEXT MONTH
  // ---------------------------------------------------------

  const goToNextMonth = () => {
    setCurrentDate(
      new Date(year, month + 1, 1)
    );
  };


  // ---------------------------------------------------------
  // GO TO TODAY
  // ---------------------------------------------------------

  const goToToday = () => {
    const today = new Date();

    setCurrentDate(today);
    setSelectedDate(formatDateKey(today));
  };


  // ---------------------------------------------------------
  // TASKS FOR SELECTED DATE
  // ---------------------------------------------------------

  const selectedDateTasks = useMemo(() => {
    if (!selectedDate) return [];

    let tasks = allTasks.filter(
      task => task.dueDate === selectedDate
    );


    // Employees only see their own tasks
    if (isEmployee) {
      tasks = tasks.filter(
        task => task.assigneeId === currentUser?.id
      );
    }


    return tasks;
  }, [
    allTasks,
    selectedDate,
    isEmployee,
    currentUser
  ]);


  // ---------------------------------------------------------
  // REMINDERS FOR SELECTED DATE
  // ---------------------------------------------------------

  const selectedDateReminders = useMemo(() => {
    if (!selectedDate) return [];

    if (!reminders) return [];


    let dateReminders = reminders.filter(
      reminder => reminder.date === selectedDate
    );


    // Employees only see their own reminders
    if (isEmployee) {
      dateReminders = dateReminders.filter(
        reminder =>
          !reminder.userId ||
          reminder.userId === currentUser?.id
      );
    }


    return dateReminders;
  }, [
    reminders,
    selectedDate,
    isEmployee,
    currentUser
  ]);


  // ---------------------------------------------------------
  // HANDLE DATE CLICK
  // ---------------------------------------------------------

  const handleDateClick = (date) => {
    if (!date) return;

    setSelectedDate(formatDateKey(date));
  };


  // ---------------------------------------------------------
  // OPEN ADD TASK
  // ---------------------------------------------------------

  const handleAddTask = () => {
    if (!selectedDate) return;

    setIsNewTaskModalOpen(true);
  };


  // ---------------------------------------------------------
  // OPEN ADD REMINDER
  // ---------------------------------------------------------

  const handleAddReminder = () => {
    if (!selectedDate) return;

    setIsReminderModalOpen(true);
  };


  // ---------------------------------------------------------
  // TODAY CHECK
  // ---------------------------------------------------------

  const todayKey = formatDateKey(new Date());


  // ---------------------------------------------------------
  // GET TASKS FOR DATE
  // ---------------------------------------------------------

  const getTasksForDate = (date) => {
    if (!date) return [];

    const dateKey = formatDateKey(date);

    let tasks = allTasks.filter(
      task => task.dueDate === dateKey
    );


    if (isEmployee) {
      tasks = tasks.filter(
        task => task.assigneeId === currentUser?.id
      );
    }


    return tasks;
  };


  // ---------------------------------------------------------
  // GET REMINDERS FOR DATE
  // ---------------------------------------------------------

  const getRemindersForDate = (date) => {
    if (!date || !reminders) return [];

    const dateKey = formatDateKey(date);

    let dateReminders = reminders.filter(
      reminder => reminder.date === dateKey
    );


    if (isEmployee) {
      dateReminders = dateReminders.filter(
        reminder =>
          !reminder.userId ||
          reminder.userId === currentUser?.id
      );
    }


    return dateReminders;
  };


  return (
    <div className="space-y-6">


      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Calendar
          </h1>

          <p className="text-sm text-text-secondary mt-1">
            View your tasks, deadlines and reminders.
          </p>
        </div>


        <div className="flex items-center gap-2">

          {/* Today */}
          <Button
            variant="secondary"
            size="sm"
            onClick={goToToday}
          >
            Today
          </Button>


          {/* Previous */}
          <button
            type="button"
            onClick={goToPreviousMonth}
            className="p-2 rounded-xl border border-border bg-card text-text-secondary hover:text-text-primary hover:border-purple/50 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>


          {/* Month */}
          <div className="min-w-[150px] text-center">
            <h2 className="text-base font-semibold text-text-primary">
              {monthName}
            </h2>
          </div>


          {/* Next */}
          <button
            type="button"
            onClick={goToNextMonth}
            className="p-2 rounded-xl border border-border bg-card text-text-secondary hover:text-text-primary hover:border-purple/50 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

        </div>

      </div>


      {/* =====================================================
          CALENDAR + SELECTED DATE
          ===================================================== */}

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">


        {/* =================================================
            CALENDAR
            ================================================= */}

        <div className="glass-card rounded-2xl border border-border overflow-hidden">


          {/* WEEK DAYS */}

          <div className="grid grid-cols-7 border-b border-border">

            {WEEK_DAYS.map(day => (

              <div
                key={day}
                className="p-3 text-center text-xs font-semibold text-text-muted uppercase tracking-wide"
              >
                {day}
              </div>

            ))}

          </div>


          {/* CALENDAR DAYS */}

          <div className="grid grid-cols-7">

            {calendarDays.map((date, index) => {

              if (!date) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-[105px] border-b border-r border-border/60 bg-card/20"
                  />
                );
              }


              const dateKey = formatDateKey(date);

              const dateTasks = getTasksForDate(date);

              const dateReminders = getRemindersForDate(date);

              const isToday = dateKey === todayKey;

              const isSelected = dateKey === selectedDate;


              return (
                <button
                  type="button"
                  key={dateKey}
                  onClick={() => handleDateClick(date)}
                  className={`
                    min-h-[105px]
                    p-2
                    text-left
                    border-b border-r border-border/60
                    transition-all
                    hover:bg-cardHover
                    focus:outline-none
                    relative
                    ${
                      isSelected
                        ? 'bg-purple/10 ring-1 ring-inset ring-purple/50'
                        : ''
                    }
                  `}
                >

                  {/* DATE NUMBER */}

                  <div className="flex items-center justify-between mb-2">

                    <span
                      className={`
                        inline-flex items-center justify-center
                        w-7 h-7
                        rounded-full
                        text-sm font-medium
                        ${
                          isToday
                            ? 'bg-purple text-white shadow-purple-glow'
                            : 'text-text-primary'
                        }
                      `}
                    >
                      {date.getDate()}
                    </span>


                    {/* EVENT COUNT */}

                    {(dateTasks.length + dateReminders.length) > 0 && (

                      <span className="text-[10px] text-text-muted">
                        {dateTasks.length + dateReminders.length}
                      </span>

                    )}

                  </div>


                  {/* TASKS */}

                  <div className="space-y-1">

                    {dateTasks.slice(0, 2).map(task => (

                      <div
                        key={task.id}
                        className="flex items-center gap-1.5 px-1.5 py-1 rounded-md bg-purple/10 text-purple text-[10px] font-medium truncate"
                      >

                        <CheckSquare className="w-3 h-3 shrink-0" />

                        <span className="truncate">
                          {task.title}
                        </span>

                      </div>

                    ))}


                    {/* REMINDERS */}

                    {dateReminders.slice(0, 1).map(reminder => (

                      <div
                        key={reminder.id}
                        className="flex items-center gap-1.5 px-1.5 py-1 rounded-md bg-amber-500/10 text-amber-400 text-[10px] font-medium truncate"
                      >

                        <Bell className="w-3 h-3 shrink-0" />

                        <span className="truncate">
                          {reminder.title}
                        </span>

                      </div>

                    ))}


                    {/* MORE */}

                    {(dateTasks.length + dateReminders.length) > 3 && (

                      <div className="text-[10px] text-text-muted px-1.5">
                        +
                        {dateTasks.length + dateReminders.length - 3}
                        {' '}more
                      </div>

                    )}

                  </div>

                </button>
              );

            })}

          </div>

        </div>


        {/* =================================================
            SELECTED DATE PANEL
            ================================================= */}

        <div className="glass-card rounded-2xl border border-border p-5 h-fit xl:sticky xl:top-6">

          {!selectedDate ? (

            /* EMPTY SELECTED DATE */

            <div className="flex flex-col items-center justify-center text-center py-10">

              <div className="w-12 h-12 rounded-xl bg-purple/10 flex items-center justify-center mb-4">

                <CalendarIcon className="w-6 h-6 text-purple" />

              </div>

              <h3 className="text-sm font-semibold text-text-primary">
                Select a date
              </h3>

              <p className="text-xs text-text-muted mt-1 max-w-[220px]">
                Click any date on the calendar to view tasks and add a task or reminder.
              </p>

            </div>

          ) : (

            /* SELECTED DATE */

            <div>


              {/* PANEL HEADER */}

              <div className="flex items-start justify-between gap-3 mb-5">

                <div>

                  <p className="text-xs text-text-muted uppercase tracking-wide font-semibold">
                    Selected Date
                  </p>

                  <h3 className="text-base font-bold text-text-primary mt-1">
                    {formatDisplayDate(selectedDate)}
                  </h3>

                </div>


                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-cardHover"
                  aria-label="Close selected date"
                >
                  <X className="w-4 h-4" />
                </button>

              </div>


              {/* ACTION BUTTONS */}

              <div className="grid grid-cols-2 gap-2 mb-6">

                <Button
                  variant="primary"
                  size="sm"
                  icon={Plus}
                  onClick={handleAddTask}
                  className="w-full"
                >
                  Add Task
                </Button>


                <Button
                  variant="secondary"
                  size="sm"
                  icon={Bell}
                  onClick={handleAddReminder}
                  className="w-full"
                >
                  Reminder
                </Button>

              </div>


              {/* =================================================
                  TASKS
                  ================================================= */}

              <div className="mb-6">

                <div className="flex items-center gap-2 mb-3">

                  <CheckSquare className="w-4 h-4 text-purple" />

                  <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                    Tasks
                  </h4>

                  <span className="text-[10px] text-text-muted">
                    ({selectedDateTasks.length})
                  </span>

                </div>


                {selectedDateTasks.length === 0 ? (

                  <p className="text-xs text-text-muted">
                    No tasks due on this date.
                  </p>

                ) : (

                  <div className="space-y-2">

                    {selectedDateTasks.map(task => (

                      <div
                        key={task.id}
                        className="p-3 rounded-xl bg-card border border-border"
                      >

                        <p className="text-sm font-medium text-text-primary">
                          {task.title}
                        </p>

                        <div className="flex items-center gap-2 mt-2">

                          <span className="text-[10px] text-text-muted">
                            {task.status}
                          </span>

                          <span className="text-[10px] text-text-muted">
                            •
                          </span>

                          <span className="text-[10px] text-text-muted">
                            {task.priority}
                          </span>

                        </div>

                      </div>

                    ))}

                  </div>

                )}

              </div>


              {/* =================================================
                  REMINDERS
                  ================================================= */}

              <div>

                <div className="flex items-center gap-2 mb-3">

                  <Bell className="w-4 h-4 text-amber-400" />

                  <h4 className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                    Reminders
                  </h4>

                  <span className="text-[10px] text-text-muted">
                    ({selectedDateReminders.length})
                  </span>

                </div>


                {selectedDateReminders.length === 0 ? (

                  <p className="text-xs text-text-muted">
                    No reminders for this date.
                  </p>

                ) : (

                  <div className="space-y-2">

                    {selectedDateReminders.map(reminder => (

                      <div
                        key={reminder.id}
                        className="p-3 rounded-xl bg-card border border-border"
                      >

                        <div className="flex items-start justify-between gap-2">

                          <p className="text-sm font-medium text-text-primary">
                            {reminder.title}
                          </p>

                          {reminder.time && (

                            <span className="text-[10px] text-text-muted whitespace-nowrap">
                              {reminder.time}
                            </span>

                          )}

                        </div>


                        {reminder.description && (

                          <p className="text-xs text-text-muted mt-1">
                            {reminder.description}
                          </p>

                        )}

                      </div>

                    ))}

                  </div>

                )}

              </div>

            </div>

          )}

        </div>

      </div>


      {/* =====================================================
          NEW TASK MODAL

          The selected calendar date is passed to the modal.
          ===================================================== */}

      <NewTaskModal
        isOpen={false}
        onClose={() => {}}
      />


      {/* =====================================================
          NEW REMINDER MODAL
          ===================================================== */}

      <NewReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => setIsReminderModalOpen(false)}
        initialDate={selectedDate}
      />

    </div>
  );
};


export default Calendar;